using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Newspaper.Api.Common;
using Newspaper.Api.Data.Extensions;
using Newspaper.Api.Extensions;
using Newspaper.Api.Features;
using Newspaper.Api.Features.EditorialCms;
using Newspaper.Api.Features.PublicReader;
using Newspaper.Api.Infrastructure;
using Scalar.AspNetCore;
using System.Text.Json.Serialization;
using System.Threading.Tasks;


namespace Newspaper.Api;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddSingleton<PersianNormalizationInterceptor>();

        builder.Services.AddValidation();

        builder.Services.ConfigureHttpJsonOptions(options =>
        {
            options.SerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
            options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
        });

        builder.Services.AddCors(options =>
        {
            options.AddPolicy("AllowAll_NextJsFrontend", policy => policy.WithOrigins("http://localhost:3000").AllowAnyHeader().AllowAnyMethod().AllowAnyOrigin());
        });

        builder.Services.AddProblemDetails();

        builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

        builder.Services.AddHybridCache();

        builder.Services.AddSqlServerPersistence(builder.Configuration);

        builder.Services.AddOpenApi();


        var app = builder.Build();


        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();

            app.MapScalarApiReference();

            app.UseCors("AllowAll_NextJsFrontend");
        }

        app.UseExceptionHandler();

        app.UseStatusCodePages();

        app.UseHttpsRedirection();

        app.MapPublicReaderEndpoints();

        app.MapEditorialCmsEndpoints();

        app.MapArticleEndpoints();

        app.MapEditionEndpoints();

        app.MapEditionPageEndpoints();

        await app.SeedDataAsync();

        await app.RunAsync();
    }
}













