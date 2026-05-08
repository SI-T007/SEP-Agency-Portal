using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

namespace RealtorsPortal.API.Services
{
    public interface IImageProcessingService
    {
        Task<(string imageUrl, string thumbnailUrl)> ProcessImageAsync(IFormFile file);
    }

    public class ImageProcessingService : IImageProcessingService
    {
        private readonly IWebHostEnvironment _environment;

        public ImageProcessingService(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        public async Task<(string imageUrl, string thumbnailUrl)> ProcessImageAsync(IFormFile file)
        {
            var rootPath = _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot");
            var uploads = Path.Combine(rootPath, "uploads");
            
            if (!Directory.Exists(uploads))
                Directory.CreateDirectory(uploads);

            var fileName = Guid.NewGuid().ToString();
            var extension = ".jpg"; // Normalized to JPG
            
            var fullPath = Path.Combine(uploads, fileName + extension);
            var thumbPath = Path.Combine(uploads, fileName + "_thumb" + extension);

            using var image = await Image.LoadAsync(file.OpenReadStream());
            
            // 1. Process Main Image (Resize if too large, e.g., max 1200px width/height)
            var mainImage = image.Clone(x => x.Resize(new ResizeOptions
            {
                Size = new Size(1200, 1200),
                Mode = ResizeMode.Max
            }));
            await mainImage.SaveAsJpegAsync(fullPath, new SixLabors.ImageSharp.Formats.Jpeg.JpegEncoder { Quality = 80 });

            // 2. Process Thumbnail (e.g., max 400px width/height)
            var thumbImage = image.Clone(x => x.Resize(new ResizeOptions
            {
                Size = new Size(400, 400),
                Mode = ResizeMode.Max
            }));
            await thumbImage.SaveAsJpegAsync(thumbPath, new SixLabors.ImageSharp.Formats.Jpeg.JpegEncoder { Quality = 75 });

            return ($"/uploads/{fileName}{extension}", $"/uploads/{fileName}_thumb{extension}");
        }
    }
}
