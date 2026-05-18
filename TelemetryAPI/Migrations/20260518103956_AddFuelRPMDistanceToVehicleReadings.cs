using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TelemetryAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddFuelRPMDistanceToVehicleReadings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<double>(
                name: "Distance",
                table: "VehicleReadings",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "FuelLevel",
                table: "VehicleReadings",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "RPM",
                table: "VehicleReadings",
                type: "float",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Distance",
                table: "VehicleReadings");

            migrationBuilder.DropColumn(
                name: "FuelLevel",
                table: "VehicleReadings");

            migrationBuilder.DropColumn(
                name: "RPM",
                table: "VehicleReadings");
        }
    }
}
