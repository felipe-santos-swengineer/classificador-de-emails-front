"use client";

import React, { useState, useEffect } from "react";
import styles from "@/public/styles/emailAnalyzer.module.css";

export default function EmailAnalyzer() {
  const [emailText, setEmailText] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ categoria?: string; resposta?: string } | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const API = process.env.API_HOST || "http://127.0.0.1:8000";

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEmailText(e.target.value);
    setFile(null);
    setFileName("");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setEmailText("");
      e.target.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!emailText.trim() && !fileName) {
      alert("Por favor, cole o texto do e-mail ou envie um arquivo .pdf/.txt.");
      return;
    }
    setLoading(true);

    const formData = new FormData();
    if (emailText.trim()) formData.append("text", emailText);
    if (fileName) formData.append("file", fileName);

    try {
      const formData = new FormData();
      if (emailText.trim()) formData.append("text", emailText);
      if (file) formData.append("file", file);

      const res = await fetch(API + "/classify", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);
      console.log("Resposta da API:", data);
      alert("Classificação concluída!");
    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao processar o e-mail.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch(process.env.API_HOST || "http://127.0.0.1:8000")
      .then((res) => res.json())
      .then((data) => console.log("Resposta da API:", data));
  }, []);


  return (
    <div className="root">
      <div className={styles.field}>
        <div className={styles.content}>
          <h2 className="text-2xl font-semibold text-gray-800 text-left mb-6 mt-6">
            Conteúdo do E-mail
          </h2>
          <div className="flex flex-col gap-6 w-full">
            <div>
              <label
                htmlFor="emailText"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Cole aqui o texto do e-mail:
              </label>
              <textarea
                id="emailText"
                rows={6}
                value={emailText}
                onChange={handleTextChange}
                placeholder="Ex: Prezado suporte, gostaria de saber o status da minha solicitação..."
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              />
            </div>
            <div className="flex flex-col items-center">
              <label
                className="block text-sm font-medium text-gray-700 mb-2"
              >ou envie um arquivo</label>
              <label
                htmlFor="fileUpload"
                className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition"
              >
                Selecionar .pdf ou .txt
                <input
                  id="fileUpload"
                  type="file"
                  accept=".pdf,.txt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
              {fileName && (
                <p className="text-sm text-gray-600 mt-2">
                  Arquivo selecionado: <strong>{fileName}</strong>
                </p>
              )}
            </div>
            <button
              className="cursor-pointer mt-6 mb-6 bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2 rounded-lg transition"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Processando..." : "Enviar para Classificação"}
            </button>
            {result && (
              <div className="mb-6 border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 text-center mb-4">
                  Resultado da Classificação:
                </h3>
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                  <p className="text-gray-700 mb-2">
                    <strong>Categoria:</strong> {result.categoria}
                  </p>
                  <p className="text-gray-700">
                    <strong>Resposta sugerida:</strong> {result.resposta}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
