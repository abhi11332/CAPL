import React, { useState } from "react";
import './index.css';
import logo from './assets/codingage_logo.webp';

// Tailwind is assumed available in the environment.
// Default export a single, ready-to-use component per instructions.
export default function CodingAgePremierLeagueTeamBuilder() {
  const [mode, setMode] = useState("form"); // 'form' | 'view'
  const [errors, setErrors] = useState([]);
  const [team, setTeam] = useState({
    name: "",
    logo: "",
    captain: { name: "", contact: "", cage: "", photo: "" },
    members: [
      { name: "", contact: "", cage: "", photo: "" },
      { name: "", contact: "", cage: "", photo: "" },
    ],
  });

  // Helpers
  const toDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleLogoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const imageUrl = URL.createObjectURL(file);
  setTeam((t) => ({ ...t, logo: imageUrl }));
  e.target.value = ""; // reset karega input
};

const handleCaptainPhotoChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const imageUrl = URL.createObjectURL(file);
  setTeam((t) => ({ ...t, captain: { ...t.captain, photo: imageUrl } }));
  e.target.value = "";
};

const handleMemberPhotoChange = (idx, e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const imageUrl = URL.createObjectURL(file);
  setTeam((t) => {
    const members = [...t.members];
    members[idx] = { ...members[idx], photo: imageUrl };
    return { ...t, members };
  });
  e.target.value = "";
};

  const updateMemberField = (idx, field, value) => {
    setTeam((t) => {
      const members = [...t.members];
      members[idx] = { ...members[idx], [field]: value };
      return { ...t, members };
    });
  };

  const removeMember = (idx) => {
    setTeam((t) => ({ ...t, members: t.members.filter((_, i) => i !== idx) }));
  };

  const addMember = () => {
    setTeam((t) => ({
      ...t,
      members: [...t.members, { name: "", contact: "", cage: "", photo: "" }],
    }));
  };

  const validate = () => {
    const errs = [];
    if (!team.name.trim()) errs.push("Team name is required.");
    if (!team.captain.name.trim()) errs.push("Captain name is required.");
    if (!team.captain.contact.trim()) errs.push("Captain contact is required.");
    // At least 1 member (besides captain) with name
    const filledMembers = team.members.filter((m) => m.name.trim());
    if (filledMembers.length === 0)
      errs.push("Add at least one team member (besides the captain).");
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    setErrors(v);
    if (v.length === 0) setMode("view");
  };

  const resetForm = () => {
    setMode("form");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-6">
      {mode === "form" ? (
        <FormView
          team={team}
          setTeam={setTeam}
          errors={errors}
          onSubmit={handleSubmit}
          onAddMember={addMember}
          onRemoveMember={removeMember}
          onLogoChange={handleLogoChange}
          onCaptainPhotoChange={handleCaptainPhotoChange}
          onMemberPhotoChange={handleMemberPhotoChange}
          updateMemberField={updateMemberField}
        />
      ) : (
        <PreviewView team={team} onEdit={resetForm} />
      )}
    </div>
  );
}

function SectionCard({ title, children, actions }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-slate-800">{title}</h2>
        {actions}
      </div>
      {children}
    </div>
  );
}

function FormView({
  team,
  setTeam,
  errors,
  onSubmit,
  onAddMember,
  onRemoveMember,
  onLogoChange,
  onCaptainPhotoChange,
  onMemberPhotoChange,
  updateMemberField,
}) {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="text-center">
       <div className="flex justify-center gap-4">
         <img src={logo} alt="" />
        <h1 className="mt-2 text-3xl md:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          Coding Age Premier League
        </h1>
       </div>
        <p className="text-slate-600 mt-2">Team Registration & Instant Preview</p>
      </header>

      {errors?.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-3 text-sm">
          <ul className="list-disc list-inside space-y-1">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6">
        <SectionCard
          title="Team Details"
          actions={
            team.logo ? (
              <img
                src={team.logo}
                alt="Team logo preview"
                className="h-12 w-12 rounded-xl object-cover border border-slate-200"
              />
            ) : null
          }
        >
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Team Name</label>
              <input
                type="text"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter team name"
                value={team.name}
                onChange={(e) => setTeam({ ...team, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Team Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={onLogoChange}
                className="mt-1 w-full text-sm"
              />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Captain Details" actions={
          team.captain.photo ? (
            <img src={team.captain.photo} alt="Captain" className="h-14 w-14 rounded-2xl object-cover border border-slate-200" />
          ) : null
        }>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700">Captain Name</label>
              <input
                type="text"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter captain name"
                value={team.captain.name}
                onChange={(e) => setTeam({ ...team, captain: { ...team.captain, name: e.target.value } })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Contact</label>
              <input
                type="tel"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Phone number"
                value={team.captain.contact}
                onChange={(e) => setTeam({ ...team, captain: { ...team.captain, contact: e.target.value } })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Cage</label>
              <input
                type="text"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="e.g., Cage A / B / C"
                value={team.captain.cage}
                onChange={(e) => setTeam({ ...team, captain: { ...team.captain, cage: e.target.value } })}
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-sm font-medium text-slate-700">Captain Photo</label>
              <input type="file" accept="image/*" onChange={onCaptainPhotoChange} className="mt-1 w-full text-sm" />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title={`Team Members (${team.members.length})`}
          actions={
            <button
              type="button"
              onClick={onAddMember}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-sm hover:bg-indigo-700"
            >
              + Add Member
            </button>
          }
        >
          <div className="space-y-5">
            {team.members.map((m, idx) => (
              <div key={idx} className="grid md:grid-cols-12 gap-3 items-end bg-slate-50 rounded-2xl p-3 border border-slate-200">
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-slate-700">Member Name</label>
                  <input
                    type="text"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Full name"
                    value={m.name}
                    onChange={(e) => updateMemberField(idx, "name", e.target.value)}
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-slate-700">Contact</label>
                  <input
                    type="tel"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Phone number"
                    value={m.contact}
                    onChange={(e) => updateMemberField(idx, "contact", e.target.value)}
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-slate-700">Cage</label>
                  <input
                    type="text"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Cage A / B / C"
                    value={m.cage}
                    onChange={(e) => updateMemberField(idx, "cage", e.target.value)}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700">Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => onMemberPhotoChange(idx, e)}
                    className="mt-1 w-full text-sm"
                  />
                </div>
                <div className="md:col-span-1 flex items-center justify-center">
                  {m.photo ? (
                    <img src={m.photo} alt="Member" className="h-12 w-12 rounded-xl object-cover border border-slate-200" />
                  ) : (
                    <div className="h-12 w-12 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs">
                      No img
                    </div>
                  )}
                </div>
                <div className="md:col-span-12 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onRemoveMember(idx)}
                    className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-sm hover:bg-rose-100"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="flex items-center justify-end gap-3">
          <button
            type="reset"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Reset
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
          >
            Submit & Preview
          </button>
        </div>
      </form>
    </div>
  );
}

function PreviewView({ team, onEdit }) {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header className="text-center">
        <div className="flex justify-center gap-4">
         <img src={logo} alt="" />
        <h1 className="mt-2 text-3xl md:text-4xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          Coding Age Premier League
        </h1>
       </div>
        
        <p className="text-slate-600 mt-2">Team Profile</p>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
          <div className="shrink-0">
            {team.logo ? (
              <img
                src={team.logo}
                alt="Team logo"
                className="h-28 w-28 rounded-2xl object-cover border border-slate-200"
              />
            ) : (
              <div className="h-28 w-28 rounded-2xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400">
                Logo
              </div>
            )}
          </div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="text-3xl font-bold text-slate-900 mt-3">{team.name || "Unnamed Team"}</h2>
            {/* <p className="text-slate-600 mt-1">Official Registration Summary</p> */}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Captain</h3>
          <div className="flex items-center gap-4">
            {team.captain.photo ? (
              <img src={team.captain.photo} alt="Captain" className="h-16 w-16 rounded-2xl object-cover border border-slate-200" />
            ) : (
              <div className="h-16 w-16 rounded-2xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-sm">
                Photo
              </div>
            )}
            <div>
              <div className="text-base font-semibold text-slate-900">{team.captain.name || "—"}</div>
              <div className="text-sm text-slate-600">Contact: {team.captain.contact || "—"}</div>
              <div className="text-sm text-slate-600">Cage: {team.captain.cage || "—"}</div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Team Members</h3>
            <span className="text-sm text-slate-500">{team.members.filter(m=>m.name.trim()).length} listed</span>
          </div>
          <ul className="grid md:grid-cols-2 gap-4">
            {team.members
              .filter((m) => m.name.trim())
              .map((m, i) => (
                <li key={i} className="flex gap-3 items-center p-3 rounded-2xl border border-slate-200">
                  {m.photo ? (
                    <img src={m.photo} alt={m.name} className="h-12 w-12 rounded-xl object-cover border border-slate-200" />
                  ) : (
                    <div className="h-12 w-12 rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 text-xs">
                      Img
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 truncate">{m.name}</div>
                    <div className="text-sm text-slate-600 truncate">Contact: {m.contact || "—"}</div>
                    <div className="text-sm text-slate-600">Cage: {m.cage || "—"}</div>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          onClick={() => window.print()}
          className="px-4 py-2 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-100"
        >
          Print / Save as PDF
        </button>
        <button
          onClick={onEdit}
          className="px-4 py-2 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
        >
          Edit Details
        </button>
      </div>
    </div>
  );
}
