using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RealtorsPortal.API.Migrations
{
    /// <inheritdoc />
    public partial class AddThumbnailUrlAndEmailFeatures : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "Settings",
                newName: "UpdatedAt");

            migrationBuilder.AddColumn<int>(
                name: "AdExpirationDays",
                table: "Settings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "ExtendedAdsEnabled",
                table: "Settings",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "ImagesPerAd",
                table: "Settings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "PaypalSecret",
                table: "Settings",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ThumbnailUrl",
                table: "ListingImages",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AdExpirationDays",
                table: "Settings");

            migrationBuilder.DropColumn(
                name: "ExtendedAdsEnabled",
                table: "Settings");

            migrationBuilder.DropColumn(
                name: "ImagesPerAd",
                table: "Settings");

            migrationBuilder.DropColumn(
                name: "PaypalSecret",
                table: "Settings");

            migrationBuilder.DropColumn(
                name: "ThumbnailUrl",
                table: "ListingImages");

            migrationBuilder.RenameColumn(
                name: "UpdatedAt",
                table: "Settings",
                newName: "CreatedAt");
        }
    }
}
