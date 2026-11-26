using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Newspaper.Api.Common;
using Newspaper.Api.Data.Extensions;
using Newspaper.Api.Extensions;
using Newspaper.Api.Infrastructure;
using Newspaper.Api.Services;
using Newspaper.Api.Services.Interfaces;
using Scalar.AspNetCore;
using System.Reflection;
using System.Text.Json.Serialization;
using System.Threading.Tasks;


namespace Newspaper.Api;

public class Program
{
    public static async Task Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        builder.Services.AddSingleton<PersianNormalizationInterceptor>();

        builder.Services.AddAuthentication();

        builder.Services.AddAuthorizationBuilder().AddPolicy("EditorialPolicy", policy => policy.RequireRole("Editor"));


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

        builder.Services.AddEndpoints(Assembly.GetExecutingAssembly());

        // Add this in Program.cs where you register your other services
        builder.Services.AddScoped<IImageStorageService, LocalDiskImageStorage>();


        var app = builder.Build();


        if (app.Environment.IsDevelopment())
        {
            app.MapOpenApi();

            app.MapScalarApiReference();

            app.UseCors("AllowAll_NextJsFrontend");
        }


        app.UseAuthentication();

        app.UseAuthorization();

        app.MapApplicationEndpoints("/api/v1");

        app.UseExceptionHandler();

        app.UseStatusCodePages();

        app.UseHttpsRedirection();


        await app.SeedDataAsync();

        await app.RunAsync();
    }
}













