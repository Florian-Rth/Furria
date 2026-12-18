using System.Threading.Channels;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveStage
{
    private readonly Lock _listenersLock = new();
    private readonly Channel<bool> _rebuilds = Channel.CreateBounded<bool>(
        new BoundedChannelOptions(1)
        {
            FullMode = BoundedChannelFullMode.DropOldest,
            SingleReader = true,
        }
    );
    private LiveStageListener[] _listeners = [];
    private LiveStageSnapshot? _shown;

    public bool HasListeners => Volatile.Read(ref _listeners).Length > 0;

    private void Leave(LiveStageListener listener)
    {
        lock (_listenersLock)
        {
            _listeners = [.. _listeners.Where(other => other != listener)];
            if (_listeners.Length == 0)
                _shown = null;
        }
    }

    internal void RequestRebuild() => _rebuilds.Writer.TryWrite(true);

    internal ValueTask<bool> NextRebuildAsync(CancellationToken ct) =>
        _rebuilds.Reader.ReadAsync(ct);

    internal void Show(LiveStageSnapshot snapshot)
    {
        LiveStageListener[] listeners;
        lock (_listenersLock)
        {
            if (_listeners.Length == 0 || snapshot == _shown)
                return;

            _shown = snapshot;
            listeners = _listeners;
        }

        foreach (var listener in listeners)
            listener.Show(snapshot);
    }

    public LiveStageListener Listen()
    {
        var listener = new LiveStageListener(Leave);
        bool isShowing;
        lock (_listenersLock)
        {
            _listeners = [.. _listeners, listener];
            isShowing = _shown is not null;
            if (_shown is { } shown)
                listener.Show(shown);
        }

        if (!isShowing)
            RequestRebuild();

        return listener;
    }
}
