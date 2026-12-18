using System.Threading.Channels;

namespace Furria.Infrastructure.LiveDirection;

public sealed class LiveStageListener : IDisposable
{
    private readonly Channel<LiveStageSnapshot> _unread = Channel.CreateBounded<LiveStageSnapshot>(
        new BoundedChannelOptions(1)
        {
            FullMode = BoundedChannelFullMode.DropOldest,
            SingleReader = true,
        }
    );
    private readonly Action<LiveStageListener> _leave;

    internal LiveStageListener(Action<LiveStageListener> leave)
    {
        _leave = leave;
    }

    internal void Show(LiveStageSnapshot snapshot) => _unread.Writer.TryWrite(snapshot);

    public ValueTask<LiveStageSnapshot> ReadAsync(CancellationToken ct) =>
        _unread.Reader.ReadAsync(ct);

    public void Dispose()
    {
        _leave(this);
        _unread.Writer.TryComplete();
    }
}
