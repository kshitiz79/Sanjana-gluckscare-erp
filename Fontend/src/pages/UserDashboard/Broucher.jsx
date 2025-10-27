import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getPdfs, getPdfSignedUrl } from '../../api/pdfApi';

const Broucher = () => {
  const [brochures, setBrochures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBrochures = async () => {
      try {
        const all = await getPdfs();
        console.log('All PDFs fetched:', all); // Debug log
        const filtered = all.filter(doc => doc.type === 'brochure');
        console.log('Filtered brochures:', filtered); // Debug log
        setBrochures(filtered);
      } catch (err) {
        console.error('Error fetching brochures:', err);
        setError('Failed to load brochures. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchBrochures();
  }, []);

  const handleViewBrochure = async (id) => {
    try {
      const signedUrl = await getPdfSignedUrl(id);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.error('Error opening brochure:', err);
      alert('Unable to open brochure. Try again later.');
    }
  };

  if (loading) return <p className="text-center mt-10">Loading brochures...</p>;
  if (error) return <p className="text-center mt-10 text-red-600">{error}</p>;
  if (!brochures.length) return <p className="text-center mt-10">No brochures found.</p>;

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Brochures</h1>
      <motion.div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {brochures.map(({ _id, title, description }) => (
          <motion.div
            key={_id}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileHover={{ scale: 1.03 }}
            className="bg-white p-6 rounded-lg shadow-md"
          >
            <h2 className="text-xl font-semibold mb-1">{title}</h2>
            <p className="text-gray-600 mb-2">{description || 'No description provided.'}</p>
            <div className="bg-gray-100 rounded-lg h-40 flex items-center justify-center mb-4">
              <div className="text-center">
                <svg className="w-12 h-12 text-gray-400 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <p className="text-gray-500 mt-2">Brochure</p>
              </div>
            </div>
            <button
              onClick={() => handleViewBrochure(_id)}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors w-full"
            >
              View Brochure
            </button>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Broucher;