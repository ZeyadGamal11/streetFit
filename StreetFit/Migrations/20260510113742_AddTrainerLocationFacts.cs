using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace StreetFit.Migrations
{
    /// <inheritdoc />
    public partial class AddTrainerLocationFacts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Facts",
                table: "Trainers",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Location",
                table: "Trainers",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Facts",
                table: "Trainers");

            migrationBuilder.DropColumn(
                name: "Location",
                table: "Trainers");
        }
    }
}
