using Microsoft.EntityFrameworkCore.Migrations;
using System;

#nullable disable

namespace Newspaper.Api.Migrations;

/// <inheritdoc />
public partial class _20261126093516_InitialNewspaperSchema : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Articles",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                Slug = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                Headline = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                Subheadline = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                Byline = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                Section = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Summary = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                BodyHtml = table.Column<string>(type: "nvarchar(max)", nullable: false),
                HeroImageUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                HeroImageCaption = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                EstimatedReadMinutes = table.Column<int>(type: "int", nullable: false),
                IsPublished = table.Column<bool>(type: "bit", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                PublishedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Articles", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "Editions",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                EditionCode = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                MastheadTitle = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                IssueDate = table.Column<DateOnly>(type: "date", nullable: false),
                Status = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                PublishedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Editions", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "EditionPages",
            columns: table => new
            {
                Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                EditionId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                PageNumber = table.Column<int>(type: "int", nullable: false),
                Slug = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Title = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                Slots = table.Column<string>(type: "nvarchar(max)", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_EditionPages", x => x.Id);
                table.ForeignKey(
                    name: "FK_EditionPages_Editions_EditionId",
                    column: x => x.EditionId,
                    principalTable: "Editions",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_Articles_IsPublished_PublishedAt",
            table: "Articles",
            columns: new[] { "IsPublished", "PublishedAt" });

        migrationBuilder.CreateIndex(
            name: "IX_Articles_Slug",
            table: "Articles",
            column: "Slug",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_EditionPages_EditionId_PageNumber",
            table: "EditionPages",
            columns: new[] { "EditionId", "PageNumber" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_EditionPages_EditionId_Slug",
            table: "EditionPages",
            columns: new[] { "EditionId", "Slug" },
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Editions_EditionCode",
            table: "Editions",
            column: "EditionCode",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_Editions_Status_IssueDate",
            table: "Editions",
            columns: new[] { "Status", "IssueDate" });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Articles");

        migrationBuilder.DropTable(
            name: "EditionPages");

        migrationBuilder.DropTable(
            name: "Editions");
    }
}
