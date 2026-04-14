import { useState, useEffect } from "react";

export default function LeadManagerFixed() {
  const BASE_URL =
    "https://ai-agent-backend-1-2djh.onrender.com/api/leadData";

  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    status: "",
  });

  // ✅ FETCH LEADS (FIXED)
  const fetchLeads = async () => {
    try {
      let url = `${BASE_URL}?page=${page}&limit=${limit}`;

      if (search) url += `&search=${search}`;
      if (status) url += `&status=${status}`;

      const res = await fetch(url);
      const data = await res.json();

      console.log("API:", data.data.leads);

      setLeads(data.data.leads);
      setTotalPages(data?.totalPages || 1);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [page, search, status]);

  // ✅ INPUT
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ SUBMIT (FIXED FOR POST & PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = editId
        ? {
            status: formData.status.toLowerCase(),
          }
        : {
            name: formData.name,
            phone: formData.phone,
            status: formData.status.toLowerCase(),
          };

      const url = editId ? `${BASE_URL}/${editId}` : BASE_URL;
      const method = editId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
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

      alert(editId ? "Updated ✅" : "Added ✅");

      setFormData({ name: "", phone: "", status: "" });
      setEditId(null);
      setIsOpen(false);

      fetchLeads();
    } catch (err) {
      console.error(err);
      alert("Server Error ❌");
    }
  };

  // ✅ EDIT
  const handleEdit = (lead) => {
    setFormData({
      name: lead.name,
      phone: lead.phone,
      status: lead.status,
    });
    setEditId(lead._id || lead.id);
    setIsOpen(true);
  };

  // ✅ DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lead?")) return;

    try {
      await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
      });

      alert("Deleted ✅");
      setLeads((prev) => prev.filter((lead) => lead._id !== id));
      // fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold">CRM Dashboard</h1>

        <div className="flex gap-2 flex-wrap">
          {/* SEARCH */}
          <input
            placeholder="Search phone..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="p-2 border rounded-lg"
          />

          {/* STATUS FILTER */}
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="p-2 border rounded-lg"
          >
            <option value="">All</option>
            <option value="new">New</option>
            <option value="pending">Pending</option>
            <option value="follow-up">Follow-up</option>
          </select>

          {/* ADD BUTTON */}
          <button
            onClick={() => {
              setIsOpen(true);
              setEditId(null);
              setFormData({ name: "", phone: "", status: "" });
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Add Lead
          </button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>

          <tbody>
            {leads.length > 0 ? (
              leads.map((lead) => (
                <tr key={lead._id || lead.id} className="border-t">
                  <td className="p-3">{lead.name}</td>
                  <td className="p-3">{lead.phone}</td>
                  <td className="p-3 capitalize">{lead.status}</td>

                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => handleEdit(lead)}
                      className="bg-yellow-400 px-3 py-1 rounded"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(lead._id || lead.id)
                      }
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center p-4">
                  No Data Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex justify-center gap-3 mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
          className="px-4 py-2 bg-gray-300 rounded"
        >
          Prev
        </button>

        <span className="px-4 py-2">
          Page {page} / {totalPages}
        </span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
          className="px-4 py-2 bg-gray-300 rounded"
        >
          Next
        </button>
      </div>

      {/* MODAL */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl w-[90%] max-w-md">
            <h2 className="text-xl font-bold mb-4 text-center">
              {editId ? "Edit Lead" : "Add Lead"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editId && (
                <>
                  <input
                    name="name"
                    placeholder="Name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-3 border rounded-lg"
                    required
                  />

                  <input
                    name="phone"
                    placeholder="+91XXXXXXXXXX"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full p-3 border rounded-lg"
                    required
                  />
                </>
              )}

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full p-3 border rounded-lg"
                required
              >
                <option value="">Select Status</option>
                <option value="new">New</option>
                <option value="pending">Pending</option>
                <option value="follow-up">Follow-up</option>
              </select>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full bg-gray-300 py-2 rounded-lg"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-2 rounded-lg"
                >
                  {editId ? "Update" : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}