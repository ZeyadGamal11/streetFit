namespace StreetFit.Services
{
    public interface IPaymentService
    {
        Task<bool> ProcessPaymentAsync(string userId, decimal amount, string description, string paymentMethod);
        decimal CalculateNetProfit(decimal amount);
    }

    public class PaymentService : IPaymentService
    {
        private const decimal PlatformCommissionRate = 0.20m; // 20% Commission

        public async Task<bool> ProcessPaymentAsync(string userId, decimal amount, string description, string paymentMethod)
        {
            // Mock implementation of Payment Gateway for Egypt (e.g., Paymob, Fawry)
            // Supports: "Visa", "Mastercard", "VodafoneCash"
            await Task.Delay(500); // Simulate network call

            if (amount <= 0) return false;

            // In a real scenario, this would contact the gateway API
            Console.WriteLine($"[PAYMENT GATEWAY] Processing {amount:C} via {paymentMethod} for User: {userId}. Desc: {description}");

            // Assume success for mock purposes
            return true;
        }

        public decimal CalculateNetProfit(decimal amount)
        {
            return amount * (1m - PlatformCommissionRate);
        }
    }
}
