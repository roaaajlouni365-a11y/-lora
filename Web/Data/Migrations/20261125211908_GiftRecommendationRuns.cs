using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EventBox.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class GiftRecommendationRuns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "GiftRecommendationRuns",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ClientId = table.Column<string>(type: "nvarchar(64)", maxLength: 64, nullable: false),
                    CustomerId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    PreferencesJson = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: false),
                    ResultJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Source = table.Column<string>(type: "nvarchar(16)", maxLength: 16, nullable: false),
                    Model = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: true),
                    CandidateCount = table.Column<int>(type: "int", nullable: false),
                    DurationMs = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_GiftRecommendationRuns", x => x.Id);
                    table.ForeignKey(
                        name: "FK_GiftRecommendationRuns_AspNetUsers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_GiftRecommendationRuns_ClientId",
                table: "GiftRecommendationRuns",
                column: "ClientId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_GiftRecommendationRuns_CustomerId_CreatedAt",
                table: "GiftRecommendationRuns",
                columns: new[] { "CustomerId", "CreatedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "GiftRecommendationRuns");
        }
    }
}
