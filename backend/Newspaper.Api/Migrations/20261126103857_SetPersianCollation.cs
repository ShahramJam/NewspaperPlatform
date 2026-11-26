using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Newspaper.Api.Migrations;

/// <inheritdoc />
public partial class _20261126103857_SetPersianCollation : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterDatabase(
            collation: "Persian_100_CI_AI");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AlterDatabase(
            oldCollation: "Persian_100_CI_AI");
    }
}
