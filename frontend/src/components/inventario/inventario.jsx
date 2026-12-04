import { useState, useEffect, useMemo } from "react";

export default function Inventario() {
    const [productos, setProductos] = useState([]);
    const [search, setSearch] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingProducto, setEditingProducto] = useState(null);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [activeFilter, setActiveFilter] = useState("All");

    const [formData, setFormData] = useState({
        producto_id: null,
        codigo: "",
        nombre: "",
        categoria: "Repuestos",
        descripcion: "",
        stock_actual: 0,
        stock_minimo: 5,
        valor_unitario: "",
    });

    useEffect(() => {
        fetch("http://localhost:3000/api/inventario")
            .then((res) => res.json())
            .then((data) => {
                const normalized = (data || []).map((p) => ({
                    ...p,
                    producto_id: p.producto_id ?? p.id ?? `INV-${Math.floor(Math.random() * 10000)}`,
                    codigo: p.codigo ?? p.referencia ?? "",
                    nombre: p.nombre ?? p.producto ?? "",
                    categoria: p.categoria ?? "Repuestos",
                    descripcion: p.descripcion ?? "",
                    stock_actual: Number(p.stock_actual ?? p.stock ?? p.cantidad ?? 0),
                    stock_minimo: Number(p.stock_minimo ?? p.min_stock ?? 5),
                    valor_unitario: Number(p.valor_unitario ?? p.precio ?? 0),
                    updated_at: p.updated_at ?? p.updatedAt ?? new Date().toISOString(),
                }));
                setProductos(normalized);
            })
            .catch((err) => console.error(err));
    }, []);

    const getStockStatus = (stock, min) => {
        const qty = Number(stock ?? 0);
        const minQty = Number(min ?? 0);
        if (qty <= 0) return "Agotado";
        if (qty <= minQty) return "Stock Bajo";
        return "Disponible";
    };

    const filteredProductos = useMemo(() => {
        const q = search.trim().toLowerCase();
        return productos
            .filter((p) => {
                const status = getStockStatus(p.stock_actual, p.stock_minimo);
                if (activeFilter === "Available" && status !== "Disponible") return false;
                if (activeFilter === "Low" && status !== "Stock Bajo") return false;
                if (activeFilter === "Out" && status !== "Agotado") return false;

                if (!q) return true;
                return [p.producto_id, p.codigo, p.nombre, p.categoria, p.descripcion]
                    .filter(Boolean)
                    .some((val) => String(val).toLowerCase().includes(q));
            })
            .sort((a, b) => String(a.nombre).localeCompare(String(b.nombre)));
    }, [search, productos, activeFilter]);

    const stats = useMemo(() => {
        const total = productos.length;
        const stockBajo = productos.filter(
            (p) => getStockStatus(p.stock_actual, p.stock_minimo) === "Stock Bajo"
        ).length;
        const agotados = productos.filter(
            (p) => getStockStatus(p.stock_actual, p.stock_minimo) === "Agotado"
        ).length;
        const valorTotal = productos.reduce(
            (acc, p) => acc + Number(p.stock_actual || 0) * Number(p.valor_unitario || 0),
            0
        );

        return { total, stockBajo, agotados, valorTotal };
    }, [productos]);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: "COP",
            maximumFractionDigits: 0,
        }).format(Number(value || 0));
    };

    const statusBadge = (status) => {
        if (status === "Agotado") return "bg-red-600 text-white";
        if (status === "Stock Bajo") return "bg-amber-500 text-black";
        return "bg-emerald-600 text-white";
    };

    const openNewProducto = () => {
        setEditingProducto(null);
        setFormData({
            producto_id: null,
            codigo: "",
            nombre: "",
            categoria: "Repuestos",
            descripcion: "",
            stock_actual: 0,
            stock_minimo: 5,
            valor_unitario: "",
        });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingProducto(null);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            ...formData,
            stock_actual: Math.max(0, Number(formData.stock_actual || 0)),
            stock_minimo: Math.max(0, Number(formData.stock_minimo || 0)),
            valor_unitario: Math.max(0, Number(formData.valor_unitario || 0)),
            updated_at: new Date().toISOString(),
        };

        if (editingProducto) {
            fetch(`http://localhost:3000/api/inventario/${editingProducto.producto_id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })
                .then((res) => res.json())
                .then((updated) => {
                    const merged = {
                        ...payload,
                        ...updated,
                        producto_id: editingProducto.producto_id,
                        stock_actual: Number(updated.stock_actual ?? payload.stock_actual),
                        stock_minimo: Number(updated.stock_minimo ?? payload.stock_minimo),
                        valor_unitario: Number(updated.valor_unitario ?? payload.valor_unitario),
                    };
                    setProductos((prev) =>
                        prev.map((p) => (p.producto_id === editingProducto.producto_id ? merged : p))
                    );
                    closeModal();
                })
                .catch((err) => console.error(err));
        } else {
            fetch("http://localhost:3000/api/inventario", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            })
                .then((res) => res.json())
                .then((saved) => {
                    const normalized = {
                        ...payload,
                        ...saved,
                        producto_id: saved.producto_id ?? saved.id ?? `INV-${Math.floor(Math.random() * 10000)}`,
                        stock_actual: Number(saved.stock_actual ?? payload.stock_actual),
                        stock_minimo: Number(saved.stock_minimo ?? payload.stock_minimo),
                        valor_unitario: Number(saved.valor_unitario ?? payload.valor_unitario),
                    };
                    setProductos((prev) => [normalized, ...prev]);
                    closeModal();
                })
                .catch((err) => console.error(err));
        }
    };

    const handleEdit = (producto) => {
        setEditingProducto(producto);
        setFormData({
            ...producto,
            codigo: producto.codigo ?? "",
            descripcion: producto.descripcion ?? "",
            stock_actual: producto.stock_actual ?? 0,
            stock_minimo: producto.stock_minimo ?? 5,
            valor_unitario: producto.valor_unitario ?? "",
        });
        setShowModal(true);
    };

    const handleDelete = (id) => {
        setItemToDelete(id);
    };

    const confirmDelete = () => {
        if (itemToDelete) {
            fetch(`http://localhost:3000/api/inventario/${itemToDelete}`, { method: "DELETE" })
                .then(() => {
                    setProductos((prev) => prev.filter((p) => p.producto_id !== itemToDelete));
                    setItemToDelete(null);
                })
                .catch((err) => console.error(err));
        }
    };

    const tabs = [
        { label: "Todo", value: "All" },
        { label: "Disponibles", value: "Available" },
        { label: "Stock Bajo", value: "Low" },
        { label: "Agotados", value: "Out" },
    ];

    return (
        <div className="p-4 sm:p-6 bg-[#0f1113] min-h-screen text-gray-200">
            {/* Header: título + acciones */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-white">Inventario</h1>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                    {/* Pestañas / filtros */}
                    <div className="flex flex-wrap gap-2 items-center bg-[#121316]/40 backdrop-blur-sm rounded-md p-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.value}
                                onClick={() => setActiveFilter(tab.value)}
                                className={`px-3 py-1.5 text-sm font-medium rounded-md transition whitespace-nowrap ${
                                    activeFilter === tab.value
                                        ? "bg-linear-to-r from-orange-600 to-orange-400 text-white shadow"
                                        : "text-gray-300 hover:bg-white/5"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Buscador */}
                    <div className="relative w-full sm:w-64">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar repuesto, código, categoría..."
                            className="w-full pl-3 pr-10 py-2 rounded-md bg-[#0b0c0d] border border-[#222] text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                        />
                        <svg
                            className="w-4 h-4 text-gray-500 absolute right-3 top-2.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
                            />
                        </svg>
                    </div>

                    {/* Botón nuevo */}
                    <button
                        onClick={openNewProducto}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md shadow-sm text-sm font-semibold transition-transform hover:scale-105"
                    >
                        + Nuevo producto
                    </button>
                </div>
            </div>

            {/* Cards métricas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-[#121316]/60 backdrop-blur-sm rounded-xl border border-[#222]">
                    <div className="text-sm text-gray-400">Total productos</div>
                    <div className="text-2xl font-bold text-white">{stats.total}</div>
                    <div className="text-xs text-gray-400 mt-1">Ítems registrados</div>
                </div>

                <div className="p-4 bg-[#121316]/60 backdrop-blur-sm rounded-xl border border-[#222]">
                    <div className="text-sm text-gray-400">Stock bajo</div>
                    <div className={`text-2xl font-bold ${stats.stockBajo > 0 ? "text-amber-400" : "text-white"}`}>
                        {stats.stockBajo}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Requieren reposición</div>
                </div>

                <div className="p-4 bg-[#121316]/60 backdrop-blur-sm rounded-xl border border-[#222]">
                    <div className="text-sm text-gray-400">Agotados</div>
                    <div className={`text-2xl font-bold ${stats.agotados > 0 ? "text-red-500" : "text-white"}`}>
                        {stats.agotados}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">Sin existencias</div>
                </div>

                <div className="p-4 bg-[#121316]/60 backdrop-blur-sm rounded-xl border border-[#222]">
                    <div className="text-sm text-gray-400">Valor inventario</div>
                    <div className="text-2xl font-bold text-white">{formatCurrency(stats.valorTotal)}</div>
                    <div className="text-xs text-gray-400 mt-1">Capital en stock</div>
                </div>
            </div>

            {/* Listado principal: tarjetas en móvil, tabla en md+ */}
            <div className="space-y-4">
                {/* Mobile list (cards) */}
                <ul className="md:hidden space-y-3">
                    {filteredProductos.map((p) => {
                        const status = getStockStatus(p.stock_actual, p.stock_minimo);
                        return (
                            <li key={p.producto_id} className="border border-[#222] p-3 rounded-xl bg-[#0b0c0d]/60">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="text-sm font-medium text-white">
                                            {p.codigo || p.producto_id}
                                        </div>
                                        <div className="text-xs text-gray-400">{p.categoria}</div>
                                    </div>

                                    <span
                                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadge(
                                            status
                                        )}`}
                                    >
                                        {status}
                                    </span>
                                </div>

                                <div className="mt-3">
                                    <div className="text-sm text-white font-medium">{p.nombre}</div>
                                    {p.descripcion && (
                                        <div className="text-sm text-gray-300 mt-1 line-clamp-2">{p.descripcion}</div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#1f1f1f] text-xs">
                                    <div className="text-gray-300">
                                        Stock: <span className="font-semibold text-white">{p.stock_actual}</span>{" "}
                                        <span className="text-gray-500">(Mín: {p.stock_minimo})</span>
                                    </div>
                                    <div className="text-orange-400 font-semibold">
                                        {formatCurrency(p.valor_unitario)}
                                    </div>
                                </div>

                                <div className="flex items-center justify-end mt-3 gap-2">
                                    <button
                                        onClick={() => handleEdit(p)}
                                        className="text-xs px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 text-gray-200"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(p.producto_id)}
                                        className="text-xs px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white"
                                    >
                                        Borrar
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>

                {/* Desktop table */}
                <div className="hidden md:block bg-[#0b0c0d]/60 border border-[#222] rounded-xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#1f1f1f] flex items-center justify-between">
                        <div className="text-sm text-gray-300 font-semibold">Productos y Repuestos</div>
                        <div className="text-xs text-gray-400">Mostrando {filteredProductos.length} resultados</div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-[#1f1f1f]">
                            <thead className="bg-[#0f1113]">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs text-orange-400">Código / ID</th>
                                    <th className="px-4 py-3 text-left text-xs text-gray-400">Producto</th>
                                    <th className="px-4 py-3 text-left text-xs text-gray-400">Stock</th>
                                    <th className="px-4 py-3 text-left text-xs text-gray-400">Valor Unitario</th>
                                    <th className="px-4 py-3 text-left text-xs text-gray-400">Estado</th>
                                    <th className="px-4 py-3 text-right text-xs text-gray-400">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#1f1f1f]">
                                {filteredProductos.map((p) => {
                                    const status = getStockStatus(p.stock_actual, p.stock_minimo);
                                    return (
                                        <tr key={p.producto_id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-4 py-3 align-top w-36">
                                                <div className="text-sm font-medium text-white">
                                                    {p.codigo || p.producto_id}
                                                </div>
                                                <div className="text-xs text-gray-500">{p.categoria}</div>
                                            </td>

                                            <td className="px-4 py-3 align-top max-w-xl">
                                                <div className="text-sm text-white font-medium">{p.nombre}</div>
                                                <div className="text-sm text-gray-400 mt-1 line-clamp-2">
                                                    {p.descripcion || "—"}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3 align-top">
                                                <div className="text-sm font-semibold text-white">
                                                    {p.stock_actual} uds
                                                </div>
                                                <div className="text-xs text-gray-500">Mínimo: {p.stock_minimo}</div>
                                            </td>

                                            <td className="px-4 py-3 align-top">
                                                <div className="text-sm text-gray-200 font-medium">
                                                    {formatCurrency(p.valor_unitario)}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3 align-top">
                                                <span
                                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${statusBadge(
                                                        status
                                                    )}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 align-top text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleEdit(p)}
                                                        className="text-sm px-2 py-1 rounded-md bg-white/5 hover:bg-white/10 text-gray-200 transition"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(p.producto_id)}
                                                        className="text-sm px-2 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white transition"
                                                    >
                                                        Borrar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {filteredProductos.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-6 text-center text-gray-500">
                                            No se encontraron productos en el inventario
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal crear/editar producto */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-black/60" onClick={closeModal} />
                    <div className="relative w-full max-w-2xl bg-linear-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-2xl border border-[#222] z-10 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-white">
                                {editingProducto ? "Editar producto" : "Nuevo producto"}
                            </h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-white">
                                X
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">
                                        Nombre del Producto / Repuesto
                                    </label>
                                    <input
                                        name="nombre"
                                        required
                                        value={formData.nombre}
                                        onChange={handleChange}
                                        placeholder="Ej: SSD Kingston 480GB"
                                        className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Código / Referencia</label>
                                    <input
                                        name="codigo"
                                        value={formData.codigo}
                                        onChange={handleChange}
                                        placeholder="Ej: REP-001"
                                        className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Categoría</label>
                                    <select
                                        name="categoria"
                                        value={formData.categoria}
                                        onChange={handleChange}
                                        className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                    >
                                        <option value="Repuestos">Repuestos</option>
                                        <option value="Almacenamiento">Almacenamiento</option>
                                        <option value="Memoria RAM">Memoria RAM</option>
                                        <option value="Periféricos">Periféricos</option>
                                        <option value="Insumos">Insumos</option>
                                        <option value="Otros">Otros</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Valor Unitario (COP)</label>
                                    <input
                                        name="valor_unitario"
                                        type="number"
                                        min="0"
                                        step="100"
                                        required
                                        value={formData.valor_unitario}
                                        onChange={handleChange}
                                        placeholder="Ej: 120000"
                                        className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Stock Actual</label>
                                    <input
                                        name="stock_actual"
                                        type="number"
                                        min="0"
                                        required
                                        value={formData.stock_actual}
                                        onChange={handleChange}
                                        className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Stock Mínimo (Alerta)</label>
                                    <input
                                        name="stock_minimo"
                                        type="number"
                                        min="0"
                                        required
                                        value={formData.stock_minimo}
                                        onChange={handleChange}
                                        className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs text-gray-400 mb-1">Descripción / Especificaciones</label>
                                <textarea
                                    name="descripcion"
                                    value={formData.descripcion}
                                    onChange={handleChange}
                                    placeholder="Marca, compatibilidad o detalles del repuesto..."
                                    rows="3"
                                    className="w-full bg-[#0b0c0d] border border-[#222] rounded-md px-3 py-2 text-sm text-gray-200 focus:ring-2 focus:ring-orange-500"
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 rounded-md bg-white/5 text-gray-200 hover:bg-white/10 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-md bg-orange-500 hover:bg-orange-600 text-white shadow-sm transition-transform hover:scale-105"
                                >
                                    {editingProducto ? "Guardar cambios" : "Crear producto"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de confirmación de eliminación */}
            {itemToDelete !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    <div className="absolute inset-0 bg-black/60" onClick={() => setItemToDelete(null)} />
                    <div className="relative w-full max-w-sm bg-linear-to-br from-gray-800 to-gray-900 p-6 rounded-xl shadow-2xl border border-[#222] z-10 text-center">
                        <div className="text-red-500 mb-4 flex justify-center">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-12 w-12"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">¿Eliminar producto?</h3>
                        <p className="text-gray-400 mb-6 text-sm">
                            Esta acción no se puede deshacer. ¿Estás seguro de que deseas eliminar este producto del
                            inventario?
                        </p>
                        <div className="flex items-center justify-center gap-3">
                            <button
                                onClick={() => setItemToDelete(null)}
                                className="px-4 py-2 rounded-md bg-white/5 text-gray-200 hover:bg-white/10 transition-colors w-full sm:w-auto"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 text-white transition-transform hover:scale-105 w-full sm:w-auto"
                            >
                                Sí, eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}