import { useState, useEffect } from "react";

export default function LeadUI() {
  const API_URL =
    "https://ai-agent-backend-1-2djh.onrender.com/api/leadData";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("pending");
  const [leads, setLeads] = useState([]);

  // 📡 Fetch Leads
  const fetchLeads = async () => {
    try {
      const res = await fetch(`${API_URL}?page=1&limit=10`);
      const data = await res.json();

      console.log("GET DATA:", data);

      // adjust based on API response
      setLeads(data?.data || data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // ➕ Submit Lead
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name,
      phone,
      status,
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Error ❌");
        return;
      }

      alert("Lead Added ✅");
      console.log("GET DATA:", data);

      setName("");
      setPhone("");
      setStatus("pending");

      // 🔥 refresh table
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-xl shadow mb-6 flex flex-wrap gap-3"
      >
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 rounded"
          required
        />

        <input
          type="text"
          placeholder="+91XXXXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="border p-2 rounded"
          required
          
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="new">new</option>
          <option value="pending">pending</option>
          <option value="follow-up">follow-up</option>
        </select>

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Add Lead
        </button>
      </form>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {leads.length > 0 ? (
              leads.map((lead, index) => (
                <tr key={lead._id || index} className="border-t">
                  <td className="p-3">{lead.name}</td>
                  <td className="p-3">{lead.phone}</td>
                  <td className="p-3 capitalize">{lead.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="text-center p-4">
                  No Data Found
                </td>
              </tr>

            )}
          </tbody>
          
        </table>
      </div>
    </div>
  );
}