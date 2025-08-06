import axios from 'axios';

const API_BASE_URL = 'https://app-ndkroppj.fly.dev';

export const uploadExcelFile = async (module: string, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(
    `${API_BASE_URL}/excel-upload/upload/${module}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  
  return response.data;
};

export const downloadTemplate = async (module: string) => {
  const response = await axios.get(
    `${API_BASE_URL}/excel-upload/template/${module}`,
    {
      responseType: 'blob',
    }
  );
  
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${module}_template.xlsx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

export const getUploadHistory = async () => {
  const response = await axios.get(`${API_BASE_URL}/excel-upload/history`);
  return response.data;
};
