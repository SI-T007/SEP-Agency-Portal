using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RealtorsPortal.API.Migrations
{
    /// <inheritdoc />
    public partial class AddViewsToListing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Views",
                table: "Listings",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Views",
                table: "Listings");
        }
    }
}
