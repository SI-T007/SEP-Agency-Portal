using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Text.Json;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ChatController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly IHttpClientFactory _httpClientFactory;

        public ChatController(IConfiguration config, IHttpClientFactory httpClientFactory)
        {
            _config = config;
            _httpClientFactory = httpClientFactory;
        }

        public class ChatRequest
        {
            public List<ChatMessage> History { get; set; } = new();
            public string SystemContext { get; set; } = "";
        }

        public class ChatMessage
        {
            public string Role { get; set; } = "user"; // "user" or "model"
            public string Text { get; set; } = "";
        }

        // POST: api/chat
        [HttpPost]
        public async Task<IActionResult> Chat([FromBody] ChatRequest request)
        {
            var apiKey = _config["Gemini:ApiKey"];
            if (string.IsNullOrEmpty(apiKey))
                return Ok(new { reply = GenerateOfflineResponse(request.History.LastOrDefault()?.Text ?? "", request.SystemContext) });

            var systemInstruction = BuildSystemInstruction(request.SystemContext);

            // Exactly compliant v1beta schema
            var geminiBody = new
            {
                system_instruction = new
                {
                    parts = new[] { new { text = systemInstruction } }
                },
                contents = request.History.Select(m => new
                {
                    role = m.Role,
                    parts = new[] { new { text = m.Text } }
                }).ToList(),
                generationConfig = new { temperature = 0.7, maxOutputTokens = 512 }
            };

            var json = System.Text.Json.JsonSerializer.Serialize(geminiBody);
            // ONLY use the exact standard endpoint for Flash. No loops.
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={apiKey}";

            var client = _httpClientFactory.CreateClient();
            var httpContent = new System.Net.Http.StringContent(json, Encoding.UTF8, "application/json");
            var response = await client.PostAsync(url, httpContent);

            if (!response.IsSuccessStatusCode)
            {
                // FAILSAFE: If Google limits the key, we parse the DB listings context LOCALLY in C#
                // so the user ALWAYS gets a working chatbot.
                return Ok(new { reply = GenerateOfflineResponse(request.History.LastOrDefault()?.Text ?? "", request.SystemContext) });
            }

            var responseBody = await response.Content.ReadAsStringAsync();
            using var doc = System.Text.Json.JsonDocument.Parse(responseBody);
            var reply = doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString() ?? "I could not generate a response.";

            return Ok(new { reply });
        }

        private string GenerateOfflineResponse(string message, string listingsContext)
        {
            var lower = message.ToLower();
            
            if (lower.Contains("rent") || lower.Contains("buy") || lower.Contains("sell") || lower.Contains("property") || lower.Contains("show") || lower.Contains("karachi"))
            {
                if (string.IsNullOrEmpty(listingsContext))
                    return "We have many properties available! Please browse our listings section.";
                
                var topListings = listingsContext.Split('\n').Take(3).ToList();
                return "*(Offline AI Match)* Here are some top properties from our database right now:\n\n" + string.Join("\n\n", topListings) + "\n\nYou can find more in the search page!";
            }

            if (lower.Contains("hi") || lower.Contains("hello"))
                return "Hello! I am your real estate assistant. I have access to our live database. Are you looking to buy, sell, or rent today?";

            return "*(Offline Mode)* I am a local assistant right now. You can ask me to show you properties for rent, buy, or sell, and I will search our live database for you!";
        }

        private string BuildSystemInstruction(string listingsContext)
        {
            var listingsBlock = !string.IsNullOrEmpty(listingsContext)
                ? $"\n\n--- CURRENT AVAILABLE LISTINGS ---\n{listingsContext}\n--- END LISTINGS ---\n\nUse these listings to give specific, accurate property recommendations."
                : "";

            return $@"You are a professional, friendly AI Real Estate Assistant for ""Realtors Portal"".
- Help users find properties (location, price, type, category)
- Reference specific listings by name and price when available
- Answer general real estate questions (mortgages, negotiations, legal, etc.)
- Keep responses concise (2-4 sentences, or a short numbered list when showing properties)
- Format property lists as: 1. Title – Price – City{listingsBlock}";
        }
    }
}
