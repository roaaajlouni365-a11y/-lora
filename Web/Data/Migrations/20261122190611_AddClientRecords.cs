using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EventBox.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddClientRecords : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "ClientRecords",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Key = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Scope = table.Column<string>(type: "nvarchar(470)", maxLength: 470, nullable: false),
                    ItemId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    OwnerUserId = table.Column<string>(type: "nvarchar(450)", maxLength: 450, nullable: true),
                    Json = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClientRecords", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ClientRecords_Key_Scope_ItemId",
                table: "ClientRecords",
                columns: new[] { "Key", "Scope", "ItemId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ClientRecords_OwnerUserId",
                table: "ClientRecords",
                column: "OwnerUserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ClientRecords");
        }
    }
}
