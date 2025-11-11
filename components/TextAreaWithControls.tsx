import React, { useState, useEffect } from 'react';
import { IconButton } from './IconButton';
import { CopyIcon, CheckIcon, ChevronUpIcon, ChevronDownIcon } from './icons';

interface TextAreaWithControlsProps {
  id: string;
  label: string;
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  isInput?: boolean;
  isVisible: boolean;
  onToggleVisibility: () => void;
  isLoading?: boolean;
  placeholder?: string;
}

export const TextAreaWithControls: React.FC<TextAreaWithControlsProps> = ({
  id,
  label,
  value,
  onChange,
  isInput = false,
  isVisible,
  onToggleVisibility,
  isLoading = false,
  placeholder,
}) => {
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    if (copySuccess) {
      const timer = setTimeout(() => setCopySuccess(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copySuccess]);

  const handleCopy = () => {
    if (value) {
      navigator.clipboard.writeText(value);
      setCopySuccess(true);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-2">
        <label htmlFor={id} className="text-base font-semibold text-slate-700">
          {label}
        </label>
        <div className="flex items-center space-x-4">
          {!isInput && (
            <IconButton onClick={handleCopy} disabled={!value} tooltip={copySuccess ? "コピーしました！" : "コピー"}>
              {copySuccess ? <CheckIcon className="w-5 h-5 text-green-500" /> : <CopyIcon className="w-5 h-5 text-slate-500" />}
            </IconButton>
          )}
          <button onClick={onToggleVisibility} className="flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors">
            {isVisible ? <ChevronUpIcon className="w-4 h-4" /> : <ChevronDownIcon className="w-4 h-4" />}
            <span>{isVisible ? "非表示" : "表示"}</span>
          </button>
        </div>
      </div>
      {isVisible && (
        <div className="relative flex-grow h-full min-h-48 bg-white rounded-lg border border-slate-200">
          <textarea
            id={id}
            value={value}
            onChange={onChange}
            readOnly={!isInput}
            placeholder={placeholder}
            className="w-full h-full p-4 bg-transparent text-slate-800 resize-none focus:outline-none placeholder-slate-400 absolute inset-0"
          />
          {isLoading && (
             <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
             </div>
          )}
        </div>
      )}
    </div>
  );
};