using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RealtorsPortal.API.Services;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ImagesController : ControllerBase
    {
        private readonly IImageProcessingService _imageService;

        public ImagesController(IImageProcessingService imageService)
        {
            _imageService = imageService;
        }

        [HttpPost("upload")]
        [Authorize]
        [DisableRequestSizeLimit]
        public async Task<IActionResult> Upload([FromForm] IEnumerable<IFormFile> files)
        {
            if (files == null || !files.Any())
                return BadRequest("No files uploaded.");

            var results = new List<object>();

            foreach (var file in files)
            {
                if (file.Length > 0)
                {
                    var (imageUrl, thumbnailUrl) = await _imageService.ProcessImageAsync(file);
                    results.Add(new { url = imageUrl, thumbnailUrl });
                }
            }

            return Ok(results);
        }
    }
}
