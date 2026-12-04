using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EventBox.Web.Data.Migrations
{
    /// <inheritdoc />
    public partial class SubscriptionsStripe : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CustomerSubscriptions_CustomerId",
                table: "CustomerSubscriptions");

            migrationBuilder.DropColumn(
                name: "BenefitsJson",
                table: "SubscriptionPlans");

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "SubscriptionPlans",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "SubscriptionPlans",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "UpdatedAt",
                table: "SubscriptionPlans",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "ClientId",
                table: "ProviderSubscriptions",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ClientId",
                table: "CustomerSubscriptions",
                type: "nvarchar(64)",
                maxLength: 64,
                nullable: false,
                defaultValue: "");

            migrationBuilder.CreateTable(
                name: "SubscriptionPlanFeatures",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PlanKey = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Text = table.Column<string>(type: "nvarchar(160)", maxLength: 160, nullable: false),
                    SortOrder = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SubscriptionPlanFeatures", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SubscriptionPlanFeatures_SubscriptionPlans_PlanKey",
                        column: x => x.PlanKey,
                        principalTable: "SubscriptionPlans",
                        principalColumn: "PlanKey",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ProviderSubscriptions_ClientId",
                table: "ProviderSubscriptions",
                column: "ClientId");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerSubscriptions_ClientId",
                table: "CustomerSubscriptions",
                column: "ClientId");

            migrationBuilder.CreateIndex(
                name: "IX_CustomerSubscriptions_CustomerId_Status",
                table: "CustomerSubscriptions",
                columns: new[] { "CustomerId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_SubscriptionPlanFeatures_PlanKey_SortOrder",
                table: "SubscriptionPlanFeatures",
                columns: new[] { "PlanKey", "SortOrder" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SubscriptionPlanFeatures");

            migrationBuilder.DropIndex(
                name: "IX_ProviderSubscriptions_ClientId",
                table: "ProviderSubscriptions");

            migrationBuilder.DropIndex(
                name: "IX_CustomerSubscriptions_ClientId",
                table: "CustomerSubscriptions");

            migrationBuilder.DropIndex(
                name: "IX_CustomerSubscriptions_CustomerId_Status",
                table: "CustomerSubscriptions");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "UpdatedAt",
                table: "SubscriptionPlans");

            migrationBuilder.DropColumn(
                name: "ClientId",
                table: "ProviderSubscriptions");

            migrationBuilder.DropColumn(
                name: "ClientId",
                table: "CustomerSubscriptions");

            migrationBuilder.AddColumn<string>(
                name: "BenefitsJson",
                table: "SubscriptionPlans",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_CustomerSubscriptions_CustomerId",
                table: "CustomerSubscriptions",
                column: "CustomerId");
        }
    }
}
