import React, { useState, useEffect } from "react";
import axios from "axios";
import BASE_URL from "../../apiConfig";
import { Edit2, Trash2, FileText, Plus, X } from "lucide-react";

export default function RecordedCourseUpload() {
  const [course, setCourse] = useState({
    title: "",
    description: "",
    username: "",
    password: "",
  });
  const [videoUrls, setVideoUrls] = useState([{ title: "", url: "" }]);
  const [pdfFile, setPdfFile] = useState(null);
  const [existingPdfUrl, setExistingPdfUrl] = useState("");
  const [removePdf, setRemovePdf] = useState(false);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState(null);

  const handleLinkChange = (index, field, value) => {
    const newLinks = [...videoUrls];
    newLinks[index][field] = value;
    setVideoUrls(newLinks);
  };

  const handleAddLink = () => setVideoUrls([...videoUrls, { title: "", url: "" }]);

  const handleRemoveLink = (index) => {
    const newLinks = videoUrls.filter((_, i) => i !== index);
    setVideoUrls(newLinks);
  };

  const fetchCourses = async () => {
    try {
      const { data } = await axios.get(`${BASE_URL}/api/recorded-courses`);
      if (data.success) {
        setCourses(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleChange = (e) => {
    setCourse({ ...course, [e.target.name]: e.target.value });
  };

  const handleEdit = (c) => {
    setEditId(c._id);
    setCourse({
      title: c.title || "",
      description: c.description || "",
      username: c.username || "",
      password: c.password || "",
    });
    setVideoUrls(
      c.videoUrls && c.videoUrls.length > 0
        ? c.videoUrls.map((link) => ({ title: link.title || "", url: link.url || "" }))
        : [{ title: "", url: "" }]
    );
    setExistingPdfUrl(c.pdfUrl || "");
    setPdfFile(null);
    setRemovePdf(false);
    const fileInput = document.getElementById("pdf-file-input");
    if (fileInput) fileInput.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setCourse({ title: "", description: "", username: "", password: "" });
    setVideoUrls([{ title: "", url: "" }]);
    setExistingPdfUrl("");
    setPdfFile(null);
    setRemovePdf(false);
    const fileInput = document.getElementById("pdf-file-input");
    if (fileInput) fileInput.value = "";
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", course.title);
      formData.append("description", course.description);
      formData.append("videoUrls", JSON.stringify(videoUrls));
      if (pdfFile) {
        formData.append("pdfFile", pdfFile);
      }

      if (editId) {
        if (course.username) formData.append("username", course.username);
        if (course.password) formData.append("password", course.password);
        if (removePdf) formData.append("removePdf", "true");

        const { data } = await axios.put(`${BASE_URL}/api/recorded-courses/${editId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (data.success) {
          alert("Recorded course updated successfully!");
          handleCancelEdit();
          fetchCourses();
        }
      } else {
        const { data } = await axios.post(`${BASE_URL}/api/recorded-courses`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (data.success) {
          alert("Recorded course added successfully!");
          handleCancelEdit();
          fetchCourses();
        }
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      const { data } = await axios.delete(`${BASE_URL}/api/recorded-courses/${id}`);
      if (data.success) {
        if (editId === id) {
          handleCancelEdit();
        }
        fetchCourses();
      }
    } catch (err) {
      alert("Failed to delete course");
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Upload / Edit Form */}
      <div className={`bg-white shadow-xl rounded-3xl p-8 border transition-all ${editId ? "border-violet-300 ring-2 ring-violet-100" : "border-slate-100"}`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-800">
              {editId ? "Edit Recorded Course" : "Upload Recorded Course"}
            </h2>
            {editId && (
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-violet-100 text-violet-700 rounded-full">
                Editing Mode
              </span>
            )}
          </div>
          {editId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>
        <p className="text-slate-500 mb-8 text-sm">
          {editId
            ? "Modify lesson details, video links, material, or student access credentials"
            : "Add a new video lesson to the student library"}
        </p>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Course Title</label>
            <input
              type="text"
              name="title"
              value={course.title}
              onChange={handleChange}
              placeholder="e.g., Basic Saree Blouse Cutting"
              required
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
            />
          </div>

          {/* Student Credentials (editable during Edit mode) */}
          {editId && (
            <div className="md:col-span-2 bg-violet-50/60 p-5 rounded-2xl border border-violet-100">
              <h4 className="text-xs font-bold text-violet-800 uppercase tracking-widest mb-3">
                Student Access Credentials
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    name="username"
                    value={course.username || ""}
                    onChange={handleChange}
                    placeholder="Course Username"
                    required
                    className="w-full p-3.5 bg-white border border-violet-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Password
                  </label>
                  <input
                    type="text"
                    name="password"
                    value={course.password || ""}
                    onChange={handleChange}
                    placeholder="Course Password"
                    required
                    className="w-full p-3.5 bg-white border border-violet-200 rounded-xl focus:ring-2 focus:ring-violet-500 outline-none text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Video Links</label>
              <button
                type="button"
                onClick={handleAddLink}
                className="text-xs font-bold text-violet-600 hover:text-violet-800 flex items-center gap-1"
              >
                <Plus size={14} /> Add Link
              </button>
            </div>
            {videoUrls.map((link, index) => (
              <div key={index} className="flex gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Link Title (e.g., Part 1)"
                  value={link.title}
                  onChange={(e) => handleLinkChange(index, "title", e.target.value)}
                  required
                  className="w-1/3 p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                />
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={link.url}
                  onChange={(e) => handleLinkChange(index, "url", e.target.value)}
                  required
                  className="flex-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all"
                />
                {videoUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveLink(index)}
                    className="text-red-500 font-bold px-4 hover:bg-red-50 rounded-2xl transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">PDF Material (Optional)</label>
            {existingPdfUrl && !pdfFile && !removePdf && (
              <div className="mb-3 p-3.5 bg-violet-50 rounded-xl border border-violet-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-violet-800 font-medium">
                  <FileText size={16} className="text-violet-600" />
                  <span>Current PDF attached</span>
                  <a
                    href={existingPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-violet-600 underline font-semibold ml-2 hover:text-violet-800"
                  >
                    View PDF ↗
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setRemovePdf(true)}
                  className="text-red-500 hover:text-red-700 font-semibold text-xs px-2.5 py-1 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Remove PDF
                </button>
              </div>
            )}
            {removePdf && (
              <div className="mb-3 p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between text-xs text-amber-800">
                <span>PDF will be removed upon saving.</span>
                <button
                  type="button"
                  onClick={() => setRemovePdf(false)}
                  className="text-amber-700 hover:underline font-semibold"
                >
                  Keep existing PDF
                </button>
              </div>
            )}
            <input
              id="pdf-file-input"
              type="file"
              accept=".pdf"
              onChange={(e) => {
                setPdfFile(e.target.files[0] || null);
                if (e.target.files[0]) setRemovePdf(false);
              }}
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
            />
            {existingPdfUrl && (
              <p className="text-[11px] text-slate-400 mt-1.5 ml-1">
                Upload a new PDF to replace the current one, or leave blank to keep existing.
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Description</label>
            <textarea
              name="description"
              value={course.description}
              onChange={handleChange}
              rows={4}
              placeholder="Explain what this lesson covers..."
              required
              className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-violet-500 outline-none transition-all resize-none"
            />
          </div>

          <div className="md:col-span-2 flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 disabled:opacity-50"
            >
              {loading
                ? editId
                  ? "Updating..."
                  : "Uploading..."
                : editId
                ? "Update Recorded Course"
                : "Save Recorded Course"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading}
                className="px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Course List */}
      <div className="bg-white shadow-xl rounded-3xl p-8 border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Existing Lessons</h2>
        <div className="grid grid-cols-1 gap-4">
          {courses.length === 0 ? (
            <p className="text-slate-400 text-center py-8 italic">No lessons uploaded yet.</p>
          ) : (
            courses.map((c) => {
              const isEditingThis = editId === c._id;
              return (
                <div
                  key={c._id}
                  className={`group p-5 rounded-2xl border transition-all flex items-center justify-between ${
                    isEditingThis
                      ? "bg-violet-50/80 border-violet-400 ring-2 ring-violet-200 shadow-sm"
                      : "bg-slate-50 border-slate-100 hover:border-violet-200"
                  }`}
                >
                  <div className="min-w-0 flex-1 pr-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-800 truncate">{c.title}</h3>
                      {isEditingThis && (
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-violet-200 text-violet-800 rounded-md">
                          Editing
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-1">{c.description}</p>
                    <div className="mt-2 flex gap-4 text-xs font-mono text-slate-600 bg-white p-2 rounded-lg border border-slate-100 inline-flex">
                      <span>User: <strong className="text-violet-600">{c.username}</strong></span>
                      <span>Pass: <strong className="text-violet-600">{c.password}</strong></span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex gap-2">
                      <span className="text-[10px] font-bold px-2 py-1 bg-violet-100 text-violet-700 rounded-lg uppercase">
                        {c.videoUrls?.length || 0} Videos
                      </span>
                      {c.pdfUrl && (
                        <a
                          href={c.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-bold px-2 py-1 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg uppercase transition-colors"
                          title="View PDF"
                        >
                          PDF ↗
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(c)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                          isEditingThis
                            ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                            : "bg-white hover:bg-violet-50 text-violet-700 border-violet-200 hover:border-violet-300"
                        }`}
                        title="Edit Course"
                      >
                        <Edit2 size={13} />
                        <span>{isEditingThis ? "Editing" : "Edit"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(c._id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                        title="Delete Course"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}