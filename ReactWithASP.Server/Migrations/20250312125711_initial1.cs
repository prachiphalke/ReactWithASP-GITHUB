using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ReactWithASP.Server.Migrations
{
    /// <inheritdoc />
    public partial class initial1 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_NodalPoints_NodalPointId",
                table: "Bookings");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_NodalPointId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "NodalPointId",
                table: "Bookings");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "NodalPointId",
                table: "Bookings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_NodalPointId",
                table: "Bookings",
                column: "NodalPointId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_NodalPoints_NodalPointId",
                table: "Bookings",
                column: "NodalPointId",
                principalTable: "NodalPoints",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
