using System.Diagnostics.CodeAnalysis;
using System.Text.RegularExpressions;

namespace Newspaper.Api.Common;

public static partial class PersianTextNormalizer
{
    private const char PersianYeh = '\u06CC'; // ی
    private const char ArabicYeh = '\u064A';  // ي
    private const char AlefMaksura = '\u0649'; // ى

    private const char PersianKaf = '\u06A9'; // ک
    private const char ArabicKaf = '\u0643';  // ك

    private const char Zwnj = '\u200C';       // نیم‌فاصله (Half-space)

    // Matches 2 or more consecutive half-spaces
    [GeneratedRegex(@"\u200C{2,}")]
    private static partial Regex MultipleZwnjRegex();

    // Matches half-spaces adjacent to standard spaces or newlines
    [GeneratedRegex(@"(\s+\u200C|\u200C+\s+)")]
    private static partial Regex ZwnjNextToSpaceRegex();

    // Matches multiple standard spaces (excluding newlines)
    [GeneratedRegex(@"[^\S\r\n]{2,}")]
    private static partial Regex MultipleSpacesRegex();

    [return: NotNullIfNotNull(nameof(input))]
    public static string? Normalize(string? input, bool normalizeDigits = true)
    {
        if (string.IsNullOrWhiteSpace(input))
        {
            return input?.Trim();
        }

        // 1. Replace Arabic characters with standard Persian equivalents
        var result = input
            .Replace(ArabicYeh, PersianYeh)
            .Replace(AlefMaksura, PersianYeh)
            .Replace(ArabicKaf, PersianKaf)
            .Replace("\u06C0", "\u0647\u0654"); // ۀ -> هٔ

        // 2. Clean up half-spaces (ZWNJ) and redundant whitespace
        result = MultipleZwnjRegex().Replace(result, "\u200C");
        result = ZwnjNextToSpaceRegex().Replace(result, " ");
        result = MultipleSpacesRegex().Replace(result, " ");

        // 3. Optionally convert Arabic-Indic digits (٠-٩) to Persian digits (۰-۹)
        if (normalizeDigits)
        {
            result = result
                .Replace('\u0660', '\u06F0')
                .Replace('\u0661', '\u06F1')
                .Replace('\u0662', '\u06F2')
                .Replace('\u0663', '\u06F3')
                .Replace('\u0664', '\u06F4')
                .Replace('\u0665', '\u06F5')
                .Replace('\u0666', '\u06F6')
                .Replace('\u0667', '\u06F7')
                .Replace('\u0668', '\u06F8')
                .Replace('\u0669', '\u06F9');
        }

        return result.Trim().Trim(Zwnj);
    }

    /// <summary>
    /// Creates a search-friendly string by also stripping half-spaces
    /// so searches match both "می‌شود" and "میشود".
    /// </summary>
    [return: NotNullIfNotNull(nameof(input))]
    public static string? NormalizeForSearch(string? input)
    {
        var normalized = Normalize(input);
        return normalized?.Replace(Zwnj.ToString(), string.Empty);
    }
}
