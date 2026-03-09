import { useState, useRef } from 'react';
import { Upload, X, ArrowLeft, ArrowRight, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { useAppStore } from '@/store';
import { Transaction, TransactionType, Account, Category } from '@/types';

interface CSVImportProps {
  onClose: () => void;
}

interface ColumnMapping {
  csvColumn: string;
  targetField: string;
}

interface ParsedRow {
  [key: string]: string;
}

interface ImportPreview {
  rows: ParsedRow[];
  mapping: ColumnMapping[];
  errors: string[];
}

export default function CSVImport({ onClose }: CSVImportProps) {
  const { accounts, categories, addTransaction } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview' | 'importing'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [csvContent, setCsvContent] = useState<string>('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [previewData, setPreviewData] = useState<ImportPreview | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState<{ success: number; failed: number; errors: string[] }>({ success: 0, failed: 0, errors: [] });

  const targetFields = [
    { value: 'type', label: 'Transaction Type', required: true },
    { value: 'amount', label: 'Amount', required: true },
    { value: 'date', label: 'Date', required: true },
    { value: 'merchant', label: 'Description/Merchant', required: false },
    { value: 'category', label: 'Category', required: false },
    { value: 'account', label: 'Account', required: false },
    { value: 'note', label: 'Note', required: false },
    { value: 'tags', label: 'Tags', required: false }
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = event.target.files?.[0];
    if (!uploadedFile) return;

    if (!uploadedFile.name.endsWith('.csv')) {
      alert('Please upload a CSV file');
      return;
    }

    setFile(uploadedFile);
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setCsvContent(content);
      parseCSV(content);
    };
    
    reader.readAsText(uploadedFile);
  };

  const parseCSV = (content: string) => {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      alert('CSV file is empty');
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    setHeaders(headers);

    const rows: ParsedRow[] = [];
    const errors: string[] = [];

    for (let i = 1; i < Math.min(lines.length, 101); i++) { // Limit to first 100 rows for preview
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
      const row: ParsedRow = {};
      
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      
      rows.push(row);
    }

    // Auto-map common column names
    const autoMapping = headers.map(header => {
      const lowerHeader = header.toLowerCase();
      let targetField = '';

      if (lowerHeader.includes('type') || lowerHeader.includes('transaction')) targetField = 'type';
      else if (lowerHeader.includes('amount') || lowerHeader.includes('value') || lowerHeader.includes('price')) targetField = 'amount';
      else if (lowerHeader.includes('date') || lowerHeader.includes('time')) targetField = 'date';
      else if (lowerHeader.includes('merchant') || lowerHeader.includes('description') || lowerHeader.includes('payee')) targetField = 'merchant';
      else if (lowerHeader.includes('category')) targetField = 'category';
      else if (lowerHeader.includes('account')) targetField = 'account';
      else if (lowerHeader.includes('note') || lowerHeader.includes('memo')) targetField = 'note';
      else if (lowerHeader.includes('tag')) targetField = 'tags';

      return {
        csvColumn: header,
        targetField
      };
    });

    setPreviewData({ rows, mapping: autoMapping, errors });
    setStep('mapping');
  };

  const updateMapping = (csvColumn: string, targetField: string) => {
    if (!previewData) return;

    const updatedMapping = previewData.mapping.map(m => 
      m.csvColumn === csvColumn ? { ...m, targetField } : m
    );

    setPreviewData({ ...previewData, mapping: updatedMapping });
  };

  const getPreviewTransactions = () => {
    if (!previewData) return [];

    return previewData.rows.slice(0, 5).map(row => {
      const transaction: any = {};
      
      previewData.mapping.forEach(mapping => {
        if (mapping.targetField) {
          transaction[mapping.targetField] = row[mapping.csvColumn];
        }
      });

      return transaction;
    });
  };

  const validateMapping = () => {
    if (!previewData) return false;

    const requiredFields = ['type', 'amount', 'date'];
    const mappedFields = previewData.mapping
      .filter(m => m.targetField)
      .map(m => m.targetField);

    return requiredFields.every(field => mappedFields.includes(field));
  };

  const handleImport = async () => {
    if (!previewData || !file) return;

    setStep('importing');
    setImportProgress(0);
    setImportResults({ success: 0, failed: 0, errors: [] });

    const rows = csvContent.split('\n').filter(line => line.trim()).slice(1); // Skip header
    let successCount = 0;
    let failedCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < rows.length; i++) {
      try {
        const values = rows[i].split(',').map(v => v.trim().replace(/"/g, ''));
        const row: ParsedRow = {};
        
        headers.forEach((header, index) => {
          row[header] = values[index] || '';
        });

        // Build transaction from mapped data
        const transactionData: any = {};
        
        previewData.mapping.forEach(mapping => {
          if (mapping.targetField && row[mapping.csvColumn]) {
            let value = row[mapping.csvColumn];
            
            // Type conversion
            switch (mapping.targetField) {
              case 'type':
                transactionData.type = value.toLowerCase().includes('income') ? 'income' : 'expense';
                break;
              case 'amount':
                transactionData.amount = parseFloat(value.replace(/[^0-9.-]/g, '')) || 0;
                break;
              case 'date':
                transactionData.date = new Date(value);
                break;
              case 'tags':
                transactionData.tags = value.split(';').map(t => t.trim()).filter(t => t);
                break;
              default:
                transactionData[mapping.targetField] = value;
            }
          }
        });

        // Set defaults for missing required fields
        if (!transactionData.type) transactionData.type = 'expense';
        if (!transactionData.amount) transactionData.amount = 0;
        if (!transactionData.date) transactionData.date = new Date();
        if (!transactionData.currency) transactionData.currency = 'USD';
        if (!transactionData.accountId) {
          const defaultAccount = accounts.find(a => !a.archived);
          transactionData.accountId = defaultAccount?.id || '';
        }

        // Map category name to ID
        if (transactionData.category) {
          const category = categories.find(c => 
            c.name.toLowerCase() === transactionData.category.toLowerCase()
          );
          transactionData.categoryId = category?.id;
        }

        // Clean up for database
        const cleanTransaction = {
          type: transactionData.type as TransactionType,
          amount: transactionData.amount,
          currency: transactionData.currency || 'USD',
          categoryId: transactionData.categoryId,
          merchant: transactionData.merchant,
          accountId: transactionData.accountId,
          date: transactionData.date,
          note: transactionData.note,
          tags: transactionData.tags || [],
          source: 'import' as const
        };

        await addTransaction(cleanTransaction);
        successCount++;
      } catch (error) {
        failedCount++;
        errors.push(`Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      setImportProgress(Math.round(((i + 1) / rows.length) * 100));
    }

    setImportResults({ success: successCount, failed: failedCount, errors });
  };

  const renderUploadStep = () => (
    <div className="text-center">
      <div className="mb-6">
        <FileText className="w-16 h-16 text-blue-600 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Import CSV File</h2>
        <p className="text-gray-600">
          Upload a CSV file containing your transactions to import them into Spendly
        </p>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-blue-500 transition-colors">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="hidden"
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex flex-col items-center space-y-2 text-blue-600 hover:text-blue-700"
        >
          <Upload className="w-12 h-12" />
          <span className="font-medium">Choose CSV File</span>
          <span className="text-sm text-gray-500">or drag and drop</span>
        </button>
      </div>

      <div className="mt-6 text-left bg-gray-50 rounded-lg p-4">
        <h3 className="font-medium text-gray-900 mb-2">CSV Format Requirements:</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• First row should contain column headers</li>
          <li>• Required columns: Type, Amount, Date</li>
          <li>• Optional columns: Description, Category, Account, Note, Tags</li>
          <li>• Date format: YYYY-MM-DD or MM/DD/YYYY</li>
          <li>• Amount: numeric values only (e.g., 25.50 or -25.50)</li>
        </ul>
      </div>
    </div>
  );

  const renderMappingStep = () => (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Map CSV Columns</h2>
      <p className="text-gray-600 mb-6">
        Match your CSV columns to the corresponding transaction fields
      </p>

      <div className="space-y-4">
        {headers.map(header => {
          const currentMapping = previewData?.mapping.find(m => m.csvColumn === header);
          return (
            <div key={header} className="flex items-center space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CSV Column: "{header}"
                </label>
                <div className="text-sm text-gray-500">
                  Sample: {previewData?.rows[0]?.[header] || '(empty)'}
                </div>
              </div>
              
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maps to:
                </label>
                <select
                  value={currentMapping?.targetField || ''}
                  onChange={(e) => updateMapping(header, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">-- Ignore Column --</option>
                  {targetFields.map(field => (
                    <option key={field.value} value={field.value}>
                      {field.label} {field.required && '*'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {!validateMapping() && (
        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-yellow-600" />
            <span className="text-sm text-yellow-800">
              Please map all required fields (Type, Amount, Date) to continue
            </span>
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-between">
        <button
          onClick={() => setStep('upload')}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        
        <button
          onClick={() => setStep('preview')}
          disabled={!validateMapping()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center space-x-2"
        >
          <span>Preview</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const renderPreviewStep = () => (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Preview Import</h2>
      <p className="text-gray-600 mb-6">
        Review how your transactions will be imported
      </p>

      <div className="space-y-4">
        {getPreviewTransactions().map((transaction, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Type:</span>
                <span className="ml-2">{transaction.type || 'N/A'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Amount:</span>
                <span className="ml-2">${transaction.amount || '0'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Date:</span>
                <span className="ml-2">{transaction.date?.toString().slice(0, 10) || 'N/A'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Description:</span>
                <span className="ml-2">{transaction.merchant || 'N/A'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Category:</span>
                <span className="ml-2">{transaction.category || 'N/A'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Account:</span>
                <span className="ml-2">{transaction.account || 'N/A'}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-blue-600" />
          <span className="text-sm text-blue-800">
            This preview shows the first 5 transactions. All {previewData?.rows.length || 0} rows will be imported.
          </span>
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        <button
          onClick={() => setStep('mapping')}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        
        <button
          onClick={handleImport}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
        >
          <span>Import {previewData?.rows.length || 0} Transactions</span>
        </button>
      </div>
    </div>
  );

  const renderImportingStep = () => (
    <div className="text-center">
      {importProgress < 100 ? (
        <>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Importing Transactions</h2>
          <div className="w-full bg-gray-200 rounded-full h-4 mb-4">
            <div 
              className="bg-blue-600 h-4 rounded-full transition-all duration-300"
              style={{ width: `${importProgress}%` }}
            />
          </div>
          <p className="text-gray-600">Importing... {importProgress}%</p>
        </>
      ) : (
        <>
          <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Import Complete!</h2>
          
          <div className="space-y-4 mb-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="text-green-800">
                <span className="font-medium">{importResults.success}</span> transactions imported successfully
              </div>
            </div>
            
            {importResults.failed > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="text-red-800">
                  <span className="font-medium">{importResults.failed}</span> transactions failed
                </div>
                {importResults.errors.length > 0 && (
                  <div className="mt-2 text-sm text-red-700">
                    {importResults.errors.slice(0, 3).map((error, index) => (
                      <div key={index}>{error}</div>
                    ))}
                    {importResults.errors.length > 3 && (
                      <div>... and {importResults.errors.length - 3} more errors</div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Done
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h1 className="text-xl font-semibold text-gray-900">Import Transactions</h1>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {step === 'upload' && renderUploadStep()}
          {step === 'mapping' && renderMappingStep()}
          {step === 'preview' && renderPreviewStep()}
          {step === 'importing' && renderImportingStep()}
        </div>
      </div>
    </div>
  );
}
