import React, { useState, useMemo, useEffect } from 'react';
import { 
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Users,
  X,
  ChevronLeft,
  LayoutDashboard,
  Download,
  Search,
  Filter,
  BarChart3,
  Plus,
  Trash2,
  TrendingUp,
  Package,
  DollarSign,
  PieChart as PieChartIcon
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Utility for merging tailwind classes
 */
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---

interface Variant {
  id: string;
  name: string;
  description?: string;
  units: number;
  value: number;
}

interface Product {
  id: string;
  name: string;
  description: string;
  customerPharmacy: string;
  physician: string;
  variants: Variant[];
  units: number;
  value: number;
  pricePerUnit: number;
}

// --- Logic (derived from user request) ---

function createProduct(name: string, description: string, customerPharmacy: string, physician: string, variants: Variant[]): Product {
  const totalUnits = variants.reduce((sum, v) => sum + v.units, 0);
  const totalValue = variants.reduce((sum, v) => sum + v.value, 0);
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    name: name,
    description: description,
    customerPharmacy: customerPharmacy,
    physician: physician,
    variants: variants,
    units: totalUnits,
    value: totalValue,
    pricePerUnit: totalUnits > 0 ? totalValue / totalUnits : 0
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function App() {
  const [products, setProducts] = useState<Product[]>([
    createProduct("IMPRA", "Vitamin D3 fortified with Omega 3", "Main Pharmacy", "Dr. Ahmed", [
      { id: 'v1-1', name: '20 Capsules', units: 15, value: 3750 }
    ]),
    createProduct("CHEPANOVIT", "Multivitamin supplement", "City Pharmacy", "Dr. Sarah", [
      { id: 'v2-1', name: '30 Tablets', units: 28, value: 3200 }
    ]),
    createProduct("GARCINIALY", "Natural weight management", "Health Plus", "Dr. Khaled", [
      { id: 'v3-1', name: '18 Capsules', units: 5, value: 1500 }
    ]),
    createProduct("SAGYMAS", "digestive Enz.", "Care Pharmacy", "Dr. Mona", [
      { id: 'v4-1', name: '30 Tablets', units: 5, value: 1350 }
    ])
  ]);

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCustomerPharmacy, setNewCustomerPharmacy] = useState('');
  const [newPhysician, setNewPhysician] = useState('');
  const [newUnits, setNewUnits] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newPricePerUnit, setNewPricePerUnit] = useState('');

  const handleNewPriceChange = (price: string) => {
    setNewPricePerUnit(price);
    const p = parseFloat(price);
    const u = parseFloat(newUnits);
    if (!isNaN(p) && !isNaN(u)) {
      setNewValue((p * u).toString());
    }
  };

  const handleNewUnitsChange = (units: string) => {
    setNewUnits(units);
    const u = parseFloat(units);
    const p = parseFloat(newPricePerUnit);
    if (!isNaN(u) && !isNaN(p)) {
      setNewValue((u * p).toString());
    }
  };

  const [newVariants, setNewVariants] = useState<Variant[]>([]);
  const [variantName, setVariantName] = useState('');
  const [variantDescription, setVariantDescription] = useState('');

  // Auto-suggest variant name and description based on product name
  useEffect(() => {
    const name = newName.toUpperCase();
    if (name === 'IMPRA') {
      setVariantName('20 Capsules');
      setNewDescription('Vitamin D3 fortified with Omega 3');
    } else if (name === 'SAGYMAS') {
      setVariantName('30 Tablets');
      setNewDescription('digestive Enz.');
    } else if (name === 'CHEPANOVIT') {
      setVariantName('30 Tablets');
      setNewDescription('Multivitamin supplement');
    } else if (name === 'GARCINIALY') {
      setVariantName('18 Capsules');
      setNewDescription('Natural weight management');
    }
  }, [newName]);

  const [variantUnits, setVariantUnits] = useState('');
  const [variantValue, setVariantValue] = useState('');
  const [variantPricePerUnit, setVariantPricePerUnit] = useState('');

  const handleVariantPriceChange = (price: string) => {
    setVariantPricePerUnit(price);
    const p = parseFloat(price);
    const u = parseFloat(variantUnits);
    if (!isNaN(p) && !isNaN(u)) {
      setVariantValue((p * u).toString());
    }
  };

  const handleVariantUnitsChange = (units: string) => {
    setVariantUnits(units);
    const u = parseFloat(units);
    const p = parseFloat(variantPricePerUnit);
    if (!isNaN(u) && !isNaN(p)) {
      setVariantValue((u * p).toString());
    }
  };

  const addVariant = () => {
    if (!variantName || !variantUnits || !variantValue) return;
    const units = parseFloat(variantUnits);
    const value = parseFloat(variantValue);
    if (isNaN(units) || isNaN(value)) return;
    
    setNewVariants([...newVariants, {
      id: Math.random().toString(36).substr(2, 9),
      name: variantName,
      description: variantDescription,
      units,
      value
    }]);
    setVariantName('');
    setVariantDescription('');
    setVariantUnits('');
    setVariantValue('');
    setVariantPricePerUnit('');
  };

  const currentFormSummary = useMemo(() => {
    let totalUnits = 0;
    let totalValue = 0;

    newVariants.forEach(v => {
      totalUnits += v.units;
      totalValue += v.value;
    });

    if (newUnits && newValue) {
      const u = parseFloat(newUnits);
      const v = parseFloat(newValue);
      if (!isNaN(u) && !isNaN(v)) {
        totalUnits += u;
        totalValue += v;
      }
    }

    return {
      totalUnits,
      totalValue,
      avgPrice: totalUnits > 0 ? totalValue / totalUnits : 0
    };
  }, [newVariants, newUnits, newValue]);

  const removeVariant = (id: string) => {
    setNewVariants(newVariants.filter(v => v.id !== id));
  };

  const editVariant = (v: Variant) => {
    setVariantName(v.name);
    setVariantDescription(v.description || '');
    setVariantUnits(v.units.toString());
    setVariantValue(v.value.toString());
    setVariantPricePerUnit((v.value / v.units).toFixed(2));
    removeVariant(v.id);
  };

  const [filterName, setFilterName] = useState('');
  const [filterPharmacy, setFilterPharmacy] = useState('');
  const [filterPhysician, setFilterPhysician] = useState('');

  const [sortConfig, setSortConfig] = useState<{ key: keyof Product | 'mix'; direction: 'asc' | 'desc' } | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // --- Calculations ---

  const processedProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchesName = p.name.toLowerCase().includes(filterName.toLowerCase());
      const matchesPharmacy = p.customerPharmacy.toLowerCase().includes(filterPharmacy.toLowerCase());
      const matchesPhysician = p.physician.toLowerCase().includes(filterPhysician.toLowerCase());
      return matchesName && matchesPharmacy && matchesPhysician;
    });

    if (sortConfig) {
      result.sort((a, b) => {
        let aValue: any;
        let bValue: any;

        if (sortConfig.key === 'mix') {
          aValue = a.value;
          bValue = b.value;
        } else {
          aValue = a[sortConfig.key];
          bValue = b[sortConfig.key];
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [products, filterName, filterPharmacy, filterPhysician, sortConfig]);

  const totalSales = useMemo(() => {
    return processedProducts.reduce((sum, p) => sum + p.value, 0);
  }, [processedProducts]);

  const totalUnits = useMemo(() => {
    return processedProducts.reduce((sum, p) => sum + p.units, 0);
  }, [processedProducts]);

  const productMixData = useMemo(() => {
    return processedProducts.map(p => ({
      name: p.name,
      value: p.value,
      units: p.units,
      percentage: totalSales > 0 ? ((p.value / totalSales) * 100).toFixed(1) : "0"
    }));
  }, [processedProducts, totalSales]);

  const physicianDistributionData = useMemo(() => {
    const distribution: Record<string, number> = {};
    processedProducts.forEach(p => {
      distribution[p.physician] = (distribution[p.physician] || 0) + p.value;
    });
    return Object.entries(distribution).map(([name, value]) => ({
      name,
      value,
      percentage: totalSales > 0 ? ((value / totalSales) * 100).toFixed(1) : "0"
    })).sort((a, b) => b.value - a.value);
  }, [processedProducts, totalSales]);

  const physicianSummaryData = useMemo(() => {
    const summary: Record<string, { units: number; revenue: number }> = {};
    processedProducts.forEach(p => {
      if (!summary[p.physician]) {
        summary[p.physician] = { units: 0, revenue: 0 };
      }
      summary[p.physician].units += p.units;
      summary[p.physician].revenue += p.value;
    });
    return Object.entries(summary).map(([physician, data]) => ({
      physician,
      ...data
    })).sort((a, b) => b.revenue - a.revenue);
  }, [processedProducts]);

  // --- Handlers ---

  const handleSort = (key: keyof Product | 'mix') => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: keyof Product | 'mix') => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  };

  const uniqueProductNames = useMemo(() => Array.from(new Set(products.map(p => p.name))), [products]);
  const uniquePharmacies = useMemo(() => Array.from(new Set(products.map(p => p.customerPharmacy))), [products]);
  const uniquePhysicians = useMemo(() => Array.from(new Set(products.map(p => p.physician))), [products]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCustomerPharmacy || !newPhysician) return;

    let finalVariants = [...newVariants];
    
    // If user filled the quick units/value fields, add them as a 'Standard' variant
    if (newUnits && newValue) {
      const units = parseFloat(newUnits);
      const value = parseFloat(newValue);
      if (!isNaN(units) && !isNaN(value)) {
        finalVariants.push({
          id: Math.random().toString(36).substr(2, 9),
          name: 'Standard',
          units,
          value
        });
      }
    }

    if (finalVariants.length === 0) return;

    const newProduct = createProduct(newName, newDescription, newCustomerPharmacy, newPhysician, finalVariants);
    setProducts([...products, newProduct]);
    
    setNewName('');
    setNewDescription('');
    setNewCustomerPharmacy('');
    setNewPhysician('');
    setNewUnits('');
    setNewValue('');
    setNewPricePerUnit('');
    setNewVariants([]);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const handleExportPDF = async () => {
    const element = document.getElementById('dashboard-content');
    if (!element) return;

    try {
      // Temporarily hide elements that shouldn't be in the PDF (like the "Add Product" form and "Actions" column)
      const form = element.querySelector('form');
      const actionHeaders = element.querySelectorAll('th:last-child');
      const actionCells = element.querySelectorAll('td:last-child');
      
      if (form) (form as HTMLElement).style.display = 'none';
      actionHeaders.forEach(h => (h as HTMLElement).style.display = 'none');
      actionCells.forEach(c => (c as HTMLElement).style.display = 'none');

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#F8F9FA'
      });

      // Restore hidden elements
      if (form) (form as HTMLElement).style.display = 'grid';
      actionHeaders.forEach(h => (h as HTMLElement).style.display = 'table-cell');
      actionCells.forEach(c => (c as HTMLElement).style.display = 'table-cell');

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`SagyPharm_Report_${new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).replace(' ', '_')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100" id="dashboard-content">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Sagy<span className="text-blue-600">Pharm</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-500 font-medium">
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <button 
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium transition-all shadow-sm"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <StatCard 
            title="Total Revenue" 
            value={`${totalSales.toLocaleString()} EGP`} 
            icon={<DollarSign className="w-5 h-5" />}
            trend="+12.5% vs last month"
            color="blue"
          />
          <StatCard 
            title="Total Units Sold" 
            value={totalUnits.toLocaleString()} 
            icon={<Package className="w-5 h-5" />}
            trend="+5.2% vs last month"
            color="emerald"
          />
          <StatCard 
            title="Avg. Price/Unit" 
            value={`${(totalUnits > 0 ? totalSales / totalUnits : 0).toFixed(2)} EGP`} 
            icon={<TrendingUp className="w-5 h-5" />}
            trend="Stable"
            color="amber"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Product Management */}
          <div className="lg:col-span-2 space-y-8">
            {/* Add Product Form */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-blue-600" />
                  Add New Product
                </h2>
              </div>
              <form onSubmit={handleAddProduct} className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Product Name</label>
                  <input 
                    type="text" 
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. SAGYMAS"
                    list="product-names"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <datalist id="product-names">
                    {uniqueProductNames.map(name => <option key={name} value={name} />)}
                  </datalist>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                  <input 
                    type="text" 
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder="e.g. Vitamin D3 + Omega 3"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Customer Pharmacy</label>
                  <input 
                    type="text" 
                    value={newCustomerPharmacy}
                    onChange={(e) => setNewCustomerPharmacy(e.target.value)}
                    placeholder="Pharmacy Name"
                    list="pharmacies"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <datalist id="pharmacies">
                    {uniquePharmacies.map(pharm => <option key={pharm} value={pharm} />)}
                  </datalist>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Physician</label>
                  <input 
                    type="text" 
                    value={newPhysician}
                    onChange={(e) => setNewPhysician(e.target.value)}
                    placeholder="Dr. Name"
                    list="physicians"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <datalist id="physicians">
                    {uniquePhysicians.map(phys => <option key={phys} value={phys} />)}
                  </datalist>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Units</label>
                  <input 
                    type="number" 
                    value={newUnits}
                    onChange={(e) => handleNewUnitsChange(e.target.value)}
                    placeholder="0"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Price/Unit</label>
                  <input 
                    type="number" 
                    value={newPricePerUnit}
                    onChange={(e) => handleNewPriceChange(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Value (EGP)</label>
                  <input 
                    type="number" 
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>

                {/* Variants Section */}
                <div className="sm:col-span-2 lg:col-span-3 xl:col-span-6 border-t border-gray-100 pt-4 mt-2">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                      <Package className="w-4 h-4 text-blue-600" />
                      Product Variants
                    </h3>
                    <span className="text-xs text-gray-400 italic">Add multiple sizes or packaging options</span>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-4 mb-4 bg-gray-50/50 p-4 rounded-xl border border-dashed border-gray-200">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Variant Name</label>
                      <input 
                        type="text" 
                        value={variantName}
                        onChange={(e) => setVariantName(e.target.value)}
                        placeholder="e.g. 30 Capsules"
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Variant Description</label>
                      <input 
                        type="text" 
                        value={variantDescription}
                        onChange={(e) => setVariantDescription(e.target.value)}
                        placeholder="e.g. Small pack"
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Variant Units</label>
                      <input 
                        type="number" 
                        value={variantUnits}
                        onChange={(e) => handleVariantUnitsChange(e.target.value)}
                        placeholder="0"
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Variant Price Per Unit</label>
                      <input 
                        type="number" 
                        value={variantPricePerUnit}
                        onChange={(e) => handleVariantPriceChange(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Value (EGP)</label>
                      <input 
                        type="number" 
                        value={variantValue}
                        onChange={(e) => setVariantValue(e.target.value)}
                        placeholder="0.00"
                        className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                    <div className="flex items-end">
                      <button 
                        type="button"
                        onClick={addVariant}
                        className="w-full bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2"
                      >
                        <Plus className="w-3 h-3" />
                        Add
                      </button>
                    </div>
                  </div>

                  {newVariants.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {newVariants.map(v => (
                        <div key={v.id} className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full text-xs font-medium text-blue-700">
                          <span>{v.name}: {v.units} units @ {v.value.toLocaleString()} EGP</span>
                          <div className="flex items-center gap-1 ml-1 border-l border-blue-200 pl-1">
                            <button 
                              type="button" 
                              onClick={() => editVariant(v)}
                              className="hover:text-blue-900 transition-colors p-0.5"
                              title="Edit Variant"
                            >
                              <Plus className="w-3 h-3 rotate-45" />
                            </button>
                            <button 
                              type="button" 
                              onClick={() => removeVariant(v.id)}
                              className="hover:text-red-500 transition-colors p-0.5"
                              title="Remove Variant"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {currentFormSummary.totalUnits > 0 && (
                    <div className="bg-blue-600/5 border border-blue-600/10 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Units</span>
                          <span className="text-sm font-bold text-gray-700">{currentFormSummary.totalUnits}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Value</span>
                          <span className="text-sm font-bold text-blue-600">{currentFormSummary.totalValue.toLocaleString()} EGP</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Avg Price/Unit</span>
                          <span className="text-sm font-bold text-gray-700">{currentFormSummary.avgPrice.toFixed(2)} EGP</span>
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 italic">
                        * Summary based on current variants and quick fields
                      </div>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2 lg:col-span-3 xl:col-span-6 flex justify-end pt-2">
                  <button 
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Save Product Record
                  </button>
                </div>
              </form>
            </section>

            {/* Filters */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
              <div className="px-6 py-3 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-semibold text-gray-700">Filter Performance Data</span>
                </div>
                {(filterName || filterPharmacy || filterPhysician) && (
                  <button 
                    onClick={() => {
                      setFilterName('');
                      setFilterPharmacy('');
                      setFilterPhysician('');
                    }}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Product Name</label>
                  <div className="relative">
                    <input 
                      type="text"
                      value={filterName}
                      onChange={(e) => setFilterName(e.target.value)}
                      placeholder="Filter by Product..."
                      className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Pharmacy</label>
                  <div className="relative">
                    <input 
                      type="text"
                      value={filterPharmacy}
                      onChange={(e) => setFilterPharmacy(e.target.value)}
                      placeholder="Filter by Pharmacy..."
                      className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Physician</label>
                  <div className="relative">
                    <input 
                      type="text"
                      value={filterPhysician}
                      onChange={(e) => setFilterPhysician(e.target.value)}
                      placeholder="Filter by Physician..."
                      className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>
            </section>

            {/* Physician Revenue Summary */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                <h2 className="font-semibold text-gray-800">Physician Revenue Summary (EGP)</h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {physicianSummaryData.map((item) => (
                    <div 
                      key={item.physician} 
                      className={cn(
                        "p-4 rounded-xl border transition-all cursor-pointer",
                        filterPhysician === item.physician 
                          ? "bg-green-50 border-green-300 shadow-sm ring-1 ring-green-300" 
                          : "bg-gray-50 border-gray-100 hover:border-green-200 hover:bg-white"
                      )}
                      onClick={() => setFilterPhysician(prev => prev === item.physician ? '' : item.physician)}
                    >
                      <h3 className="text-sm font-bold text-gray-700 mb-2 truncate" title={item.physician}>
                        {item.physician}
                      </h3>
                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Revenue</p>
                          <p className="text-lg font-bold text-green-600">{item.revenue.toLocaleString()} <span className="text-[10px] font-normal text-gray-400">EGP</span></p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Share</p>
                          <p className="text-sm font-semibold text-gray-600">{((item.revenue / totalSales) * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {physicianSummaryData.length === 0 && (
                    <div className="col-span-full py-8 text-center text-gray-400 italic">
                      No physician data available for the current filters.
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Product Table */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  Product Performance
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/30">
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('name')}
                      >
                        <div className="flex items-center gap-1">
                          Product {getSortIcon('name')}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Description
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('customerPharmacy')}
                      >
                        <div className="flex items-center gap-1">
                          Customer Pharmacy {getSortIcon('customerPharmacy')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('physician')}
                      >
                        <div className="flex items-center gap-1">
                          Physician {getSortIcon('physician')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('units')}
                      >
                        <div className="flex items-center justify-end gap-1">
                          Units {getSortIcon('units')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('value')}
                      >
                        <div className="flex items-center justify-end gap-1">
                          Value {getSortIcon('value')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('pricePerUnit')}
                      >
                        <div className="flex items-center justify-end gap-1">
                          Price/Unit {getSortIcon('pricePerUnit')}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right cursor-pointer hover:text-blue-600 transition-colors"
                        onClick={() => handleSort('mix')}
                      >
                        <div className="flex items-center justify-end gap-1">
                          Mix % {getSortIcon('mix')}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {processedProducts.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="px-6 py-12 text-center text-gray-400 italic">
                          {products.length === 0 ? "No products added yet. Start by adding one above." : "No products match your current filters."}
                        </td>
                      </tr>
                    ) : (
                      processedProducts.map((p, idx) => {
                        const mix = totalSales > 0 ? ((p.value / totalSales) * 100).toFixed(1) : "0";
                        const isExpanded = expandedRows.has(p.id);
                        return (
                          <React.Fragment key={p.id}>
                            <tr 
                              className={cn(
                                "hover:bg-blue-50/30 transition-colors group cursor-pointer",
                                isExpanded && "bg-blue-50/50"
                              )}
                              onClick={() => toggleRow(p.id)}
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-2">
                                    {p.variants.length > 0 ? (
                                      isExpanded ? <ChevronDown className="w-4 h-4 text-blue-500" /> : <ChevronRight className="w-4 h-4 text-gray-400" />
                                    ) : (
                                      <div className="w-4" />
                                    )}
                                    <div 
                                      className="w-2 h-2 rounded-full" 
                                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                                    />
                                  </div>
                                  <span className="font-medium text-gray-700">{p.name}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-gray-500 italic">{p.description}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-gray-600">{p.customerPharmacy}</span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm text-gray-600 italic">{p.physician}</span>
                              </td>
                              <td className="px-6 py-4 text-right font-mono text-sm text-gray-600">{p.units}</td>
                              <td className="px-6 py-4 text-right font-mono text-sm text-gray-900 font-semibold">{p.value.toLocaleString()} EGP</td>
                              <td className="px-6 py-4 text-right font-mono text-sm text-gray-600">{p.pricePerUnit.toFixed(2)} EGP</td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex flex-col items-end gap-1">
                                  <span className="text-sm font-bold text-blue-600">{mix}%</span>
                                  <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-blue-500" 
                                      style={{ width: `${mix}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-center">
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteProduct(p.id);
                                  }}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                            {isExpanded && p.variants.map((v) => (
                              <tr key={v.id} className="bg-gray-50/40 text-[11px] border-l-4 border-blue-400 hover:bg-blue-50/50 transition-colors">
                                <td className="px-12 py-2 text-gray-500 font-medium">
                                  <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                      <div className="w-1.5 h-1.5 rounded-full bg-blue-300" />
                                      <span className="text-blue-600 font-bold uppercase text-[9px] tracking-tighter mr-1">Variant:</span>
                                      {v.name}
                                    </div>
                                    {v.description && (
                                      <span className="text-[10px] text-gray-400 italic ml-3.5 mt-0.5">{v.description}</span>
                                    )}
                                  </div>
                                </td>
                                <td colSpan={4} className="px-6 py-2 text-gray-400 italic">Individual variant breakdown</td>
                                <td className="px-6 py-2 text-right font-mono text-gray-600">{v.units}</td>
                                <td className="px-6 py-2 text-right font-mono text-gray-600">{v.value.toLocaleString()} EGP</td>
                                <td className="px-6 py-2 text-right font-mono text-gray-600">{v.units > 0 ? (v.value / v.units).toFixed(2) : "0.00"} EGP</td>
                                <td colSpan={2}></td>
                              </tr>
                            ))}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Column: Visualizations */}
          <div className="space-y-8">
            {/* Sales Mix Pie Chart */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <PieChartIcon className="w-4 h-4 text-blue-600" />
                  Revenue Distribution
                </h2>
              </div>
              <div className="p-6 flex-1 min-h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={productMixData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      onClick={(data) => {
                        if (data && data.name) {
                          setFilterName(prev => prev === data.name ? '' : data.name);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {productMixData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[index % COLORS.length]} 
                          className={cn(
                            "transition-all duration-300",
                            filterName && filterName !== entry.name ? "opacity-30" : "opacity-100 hover:opacity-80"
                          )}
                        />
                      ))}
                    </Pie>
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white p-3 border border-gray-100 shadow-xl rounded-xl">
                              <p className="font-bold text-gray-800 mb-1">{data.name}</p>
                              <p className="text-sm text-blue-600 font-semibold">
                                Revenue: {data.value.toLocaleString()} EGP ({data.percentage}%)
                              </p>
                              <p className="text-sm text-gray-500">
                                Units Sold: {data.units.toLocaleString()}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Units Bar Chart */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  Units by Product
                </h2>
              </div>
              <div className="p-6 flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={processedProducts}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#94A3B8' }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#94A3B8' }}
                    />
                    <Tooltip 
                      cursor={{ fill: '#F8FAFC' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const percentage = totalSales > 0 ? ((data.value / totalSales) * 100).toFixed(1) : "0";
                          return (
                            <div className="bg-white p-3 border border-gray-100 shadow-xl rounded-xl">
                              <p className="font-bold text-gray-800 mb-1">{data.name}</p>
                              <p className="text-sm text-blue-600 font-semibold">
                                Units Sold: {data.units.toLocaleString()}
                              </p>
                              <p className="text-sm text-gray-500">
                                Revenue: {data.value.toLocaleString()} EGP ({percentage}%)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar 
                      dataKey="units" 
                      fill="#3B82F6" 
                      radius={[4, 4, 0, 0]} 
                      barSize={40}
                      onClick={(data) => {
                        if (data && data.name) {
                          setFilterName(prev => prev === data.name ? '' : data.name);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {processedProducts.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          className={cn(
                            "transition-all duration-300",
                            filterName && filterName !== entry.name ? "opacity-30" : "opacity-100 hover:opacity-80"
                          )}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Physician Revenue Analysis Bar Chart */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-blue-600" />
                  Physician Revenue Analysis
                </h2>
              </div>
              <div className="p-6 flex-1 min-h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={physicianDistributionData} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                    <XAxis 
                      type="number"
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: '#94A3B8' }}
                      tickFormatter={(value) => `${value.toLocaleString()}`}
                    />
                    <YAxis 
                      dataKey="name" 
                      type="category"
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 11, fill: '#64748B', fontWeight: 500 }}
                      width={120}
                    />
                    <Tooltip 
                      cursor={{ fill: '#F8FAFC' }}
                      formatter={(value: number, name: string, props: any) => [
                        `${value.toLocaleString()} EGP (${props.payload.percentage}%)`, 
                        'Revenue'
                      ]}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                    />
                    <Bar 
                      dataKey="value" 
                      name="Revenue" 
                      fill="#10B981" 
                      radius={[0, 4, 4, 0]} 
                      barSize={25}
                      onClick={(data) => {
                        if (data && data.name) {
                          setFilterPhysician(prev => prev === data.name ? '' : data.name);
                        }
                      }}
                      className="cursor-pointer"
                    >
                      {physicianDistributionData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={COLORS[index % COLORS.length]} 
                          className={cn(
                            "transition-all duration-300",
                            filterPhysician && filterPhysician !== entry.name ? "opacity-30" : "opacity-100 hover:opacity-80"
                          )}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>© 2026 SalesMixPro Analytics. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gray-600 transition-colors">Documentation</a>
            <a href="#" className="hover:text-gray-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-gray-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- Sub-components ---

function StatCard({ title, value, icon, trend, color }: { 
  title: string; 
  value: string; 
  icon: React.ReactNode; 
  trend: string;
  color: 'blue' | 'emerald' | 'amber';
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600"
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2.5 rounded-xl", colorClasses[color])}>
          {icon}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{title}</span>
      </div>
      <div className="flex flex-col">
        <span className="text-3xl font-bold tracking-tight text-gray-900">{value}</span>
        <span className="text-xs font-medium text-emerald-600 mt-1">{trend}</span>
      </div>
    </div>
  );
}

