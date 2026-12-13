import React, { useState } from 'react';
import API from '../services/api';

const ProtectedAttachment = ({ attachment, children, className, style }) => {
  const [downloading, setDownloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const filename = typeof attachment === 'string' ? attachment.split('/').pop() : '';

  const handleDownload = async (event) => {
    event.preventDefault();
    if (!filename || downloading) return;

    setDownloading(true);
    setErrorMessage('');
    const previewWindow = window.open('about:blank', '_blank');
    if (previewWindow) previewWindow.opener = null;

    try {
      const response = await API.get(`/files/${encodeURIComponent(filename)}`, {
        responseType: 'blob',
      });
      const objectUrl = window.URL.createObjectURL(response.data);
      if (previewWindow) {
        previewWindow.location.replace(objectUrl);
      } else {
        const downloadLink = document.createElement('a');
        downloadLink.href = objectUrl;
        downloadLink.download = filename;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();
      }
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 60000);
    } catch (error) {
      previewWindow?.close();
      let message = error.response?.data?.message || 'Unable to download attachment';
      if (error.response?.data instanceof Blob) {
        try {
          const responseBody = JSON.parse(await error.response.data.text());
          message = responseBody.message || message;
        } catch {
          message = 'Unable to download attachment';
        }
      }
      setErrorMessage(message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <a
        href="#attachment"
        onClick={handleDownload}
        className={className}
        style={style}
        aria-busy={downloading}
      >
        {downloading ? 'Preparing download...' : children}
      </a>
      {errorMessage && (
        <span role="alert" style={{ display: 'block', color: '#f87171', fontSize: '0.75rem', marginTop: '0.25rem' }}>
          {errorMessage}
        </span>
      )}
    </>
  );
};

export default ProtectedAttachment;
