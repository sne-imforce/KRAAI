import { Top } from "@/components/Top";
import { createRole } from "@/app/actions";

export default function NewRole() {
  return (
    <>
      <Top crumbs={[{ label: "Roles", href: "/crm/roles" }, { label: "New role" }]} />
      <form action={createRole} className="content col" style={{ gap: 16, maxWidth: 820 }}>
        <h1>New role</h1>
        <div className="card sec col" style={{ gap: 12 }}>
          <div className="grid2">
            <label className="field">Job title<input className="input" name="title" required /></label>
            <label className="field">Company<input className="input" name="company" required /></label>
          </div>
          <div className="grid2">
            <label className="field">Hiring team
              <select className="input" name="hiringTeam"><option value="client">Client of the agency</option><option value="in-house">In-house team</option></select>
            </label>
            <label className="field">Hiring manager<input className="input" name="hiringManager" /></label>
          </div>
          <div className="grid2">
            <label className="field">Location<input className="input" name="location" defaultValue="Johannesburg" /></label>
            <label className="field">Work mode<select className="input" name="mode"><option>Hybrid</option><option>On-site</option><option>Remote</option></select></label>
          </div>
          <div className="grid2">
            <label className="field">Salary<input className="input" name="salary" placeholder="R450k – R520k" /></label>
            <label className="field">Type<select className="input" name="type"><option>Permanent</option><option>Contract</option></select></label>
          </div>
          <div className="grid2">
            <label className="field">Skills (comma separated)<input className="input" name="skills" placeholder="SQL, Power BI" /></label>
            <label className="field">Minimum years<input className="input" name="minYears" type="number" min={0} defaultValue={2} /></label>
          </div>
        </div>
        <div><button className="btn btn-primary">Create role and open the board</button></div>
      </form>
    </>
  );
}
