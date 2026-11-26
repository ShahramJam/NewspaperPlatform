using System.IO;
using System.Threading;
using System.Threading.Tasks;

namespace Newspaper.Api.Services.Interfaces;

public interface IImageStorageService
{
    Task<StoredImageResult> UploadAsync(
        Stream fileStream,
        string originalFileName,
        string contentType,
        CancellationToken cancellationToken = default);

    Task DeleteAsync(string imageUrl, CancellationToken cancellationToken = default);
}
