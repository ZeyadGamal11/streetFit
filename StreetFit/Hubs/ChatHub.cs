using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;

namespace StreetFit.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        public async Task SendMessage(string user, string message)
        {
            // In a full implementation, we'd route this to a specific booking/trainer chat room.
            await Clients.All.SendAsync("ReceiveMessage", user, message);
        }

        public async Task JoinBookingGroup(string bookingId)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"Booking_{bookingId}");
        }

        public async Task SendMessageToBooking(string bookingId, string user, string message)
        {
            await Clients.Group($"Booking_{bookingId}").SendAsync("ReceiveMessage", user, message);
        }
    }
}
