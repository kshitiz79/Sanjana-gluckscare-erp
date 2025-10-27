import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getPdfs, getPdfSignedUrl } from "../../api/pdfApi";

const PdfAndFiles = () => {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const data = await getPdfs();
        const filteredData = data.filter(doc => doc.type === 'pdf');
        setPdfs(filteredData);
      } catch (err) {
        console.error(err);
        setError("Unable to load documents. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchDocuments();
  }, []);

  const handleView = async (id) => {
    try {
      const signedUrl = await getPdfSignedUrl(id);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error(err);
      alert('Unable to open PDF. Try again later.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <p className="text-gray-600">Loading documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Document Library</h1>
      </div>

      {pdfs.length === 0 ? (
        <p className="text-gray-600 text-center">No documents available.</p>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {pdfs.map((doc) => (
            <motion.div
              key={doc._id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-xl shadow-md p-5 flex flex-col hover:shadow-sm transition-all duration-300 border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-1" title={doc.title}>
                {doc.title || "Untitled Document"}
              </h3>
              <p className="text-gray-600 mb-4 line-clamp-2">
                {doc.description || "No description provided."}
              </p>

              <div className="bg-gray-100 rounded-lg h-40 flex items-center justify-center mb-4">
                <div className="text-center">
                  <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  <p className="text-gray-500 mt-2">PDF Document</p>
                </div>
              </div>

              <button
                onClick={() => handleView(doc._id)}
                className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors mt-auto"
              >
                View PDF
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default PdfAndFiles;
