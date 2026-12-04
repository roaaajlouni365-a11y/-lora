using EventBox.Web.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace EventBox.Web.Data.Migrations;
[DbContext(typeof(AppDbContext))]
[Migration("20261204000100_ThreadMessageAttachments")]
public partial class ThreadMessageAttachments:Migration{
 protected override void Up(MigrationBuilder migrationBuilder)=>migrationBuilder.AddColumn<string>(name:"AttachmentJson",table:"ThreadMessages",type:"nvarchar(max)",nullable:true);
 protected override void Down(MigrationBuilder migrationBuilder)=>migrationBuilder.DropColumn(name:"AttachmentJson",table:"ThreadMessages");
}
