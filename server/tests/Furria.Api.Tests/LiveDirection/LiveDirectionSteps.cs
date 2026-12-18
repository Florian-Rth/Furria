using FastEndpoints;
using Furria.Api.Endpoints.LiveDirection;
using Furria.Api.Endpoints.RunningOrders;
using Xunit;
using static Furria.Api.Tests.RunningOrders.RunningOrderSteps;

namespace Furria.Api.Tests.LiveDirection;

internal static class LiveDirectionSteps
{
    internal static async Task<IReadOnlyList<int>> PlacedActsAsync(
        HttpClient plannerClient,
        int eventId,
        params string[] names
    )
    {
        var actIds = new List<int>();
        foreach (var name in names)
            actIds.Add(await CreateActAsync(plannerClient, name));
        await SavedAsync(
            plannerClient,
            eventId,
            null,
            [.. actIds.Select((actId, position) => Line(actId, position))]
        );

        return actIds;
    }

    internal static Task<TestResult<StartLiveEveningResponse>> StartAsync(
        HttpClient client,
        int eventId,
        bool trial = false
    ) =>
        client.POSTAsync<StartLiveEvening, StartLiveEveningRequest, StartLiveEveningResponse>(
            new() { EventId = eventId, Trial = trial }
        );

    internal static async Task<LiveEveningDto> StartedAsync(
        HttpClient client,
        int eventId,
        bool trial = false
    )
    {
        var (response, result) = await StartAsync(client, eventId, trial);
        response.EnsureSuccessStatusCode();

        return result.Evening!;
    }

    internal static Task<TestResult<AdvanceLiveEveningResponse>> NextAsync(
        HttpClient client,
        LiveEveningDto evening
    ) =>
        client.POSTAsync<AdvanceLiveEvening, AdvanceLiveEveningRequest, AdvanceLiveEveningResponse>(
            new() { LiveEveningId = evening.LiveEveningId, Version = evening.Version }
        );

    internal static async Task<LiveEveningDto> AdvancedAsync(
        HttpClient client,
        LiveEveningDto evening
    )
    {
        var (response, result) = await NextAsync(client, evening);
        response.EnsureSuccessStatusCode();

        return result.Evening!;
    }

    internal static Task<TestResult<StepBackLiveEveningResponse>> BackAsync(
        HttpClient client,
        LiveEveningDto evening
    ) =>
        client.POSTAsync<
            StepBackLiveEvening,
            StepBackLiveEveningRequest,
            StepBackLiveEveningResponse
        >(new() { LiveEveningId = evening.LiveEveningId, Version = evening.Version });

    internal static Task<TestResult<EndLiveEveningResponse>> EndAsync(
        HttpClient client,
        LiveEveningDto evening
    ) =>
        client.POSTAsync<EndLiveEvening, EndLiveEveningRequest, EndLiveEveningResponse>(
            new() { LiveEveningId = evening.LiveEveningId, Version = evening.Version }
        );

    internal static Task<TestResult<PutLiveEveningUpcomingResponse>> ReplaceUpcomingAsync(
        HttpClient client,
        LiveEveningDto evening,
        params int[] actIds
    ) =>
        client.PUTAsync<
            PutLiveEveningUpcoming,
            PutLiveEveningUpcomingRequest,
            PutLiveEveningUpcomingResponse
        >(
            new()
            {
                LiveEveningId = evening.LiveEveningId,
                Version = evening.Version,
                ActIds = actIds,
            }
        );

    internal static Task<TestResult<GetLiveDirectionEventResponse>> GetEventAsync(
        HttpClient client,
        int eventId
    ) =>
        client.GETAsync<
            GetLiveDirectionEvent,
            GetLiveDirectionEventRequest,
            GetLiveDirectionEventResponse
        >(new() { EventId = eventId });

    internal static Task<TestResult<GetRunningOrderResponse>> GetRunningOrderAsync(
        HttpClient client,
        int eventId
    ) =>
        client.GETAsync<GetRunningOrder, GetRunningOrderRequest, GetRunningOrderResponse>(
            new() { EventId = eventId }
        );

    internal static async Task<PostPublicLiveMonitorResponse> MonitorPairingAsync(
        HttpClient anonymousClient
    )
    {
        var (response, result) = await anonymousClient.POSTAsync<
            PostPublicLiveMonitor,
            PostPublicLiveMonitorResponse
        >();
        response.EnsureSuccessStatusCode();

        return result;
    }

    internal static Task<TestResult<PostLiveEveningMonitorResponse>> PairAsync(
        HttpClient client,
        LiveEveningDto evening,
        string code
    ) =>
        client.POSTAsync<
            PostLiveEveningMonitor,
            PostLiveEveningMonitorRequest,
            PostLiveEveningMonitorResponse
        >(new() { LiveEveningId = evening.LiveEveningId, Code = code });

    internal static async Task<LiveMonitorDto> PairedAsync(
        HttpClient client,
        LiveEveningDto evening,
        string code
    )
    {
        var (response, result) = await PairAsync(client, evening, code);
        response.EnsureSuccessStatusCode();

        return Assert.Single(result.Monitors);
    }

    internal static Task<HttpResponseMessage> RemoveMonitorAsync(
        HttpClient client,
        LiveEveningDto evening,
        int monitorId
    ) =>
        client.DELETEAsync<DeleteLiveEveningMonitorById, DeleteLiveEveningMonitorByIdRequest>(
            new() { LiveEveningId = evening.LiveEveningId, MonitorId = monitorId }
        );
}
