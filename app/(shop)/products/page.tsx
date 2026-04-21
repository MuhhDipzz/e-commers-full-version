export default function ProductsPage() {
  return (
    <div className="min-h-screen container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Products</h1>
      
      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
        {/* Placeholder products */}
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
            <div className="bg-gray-200 h-48 rounded-md mb-4"></div>
            <h3 className="font-semibold mb-2">Product {i}</h3>
            <p className="text-muted-foreground text-sm mb-2">Sample product description</p>
            <p className="text-lg font-bold text-primary">Rp 299.000</p>
          </div>
        ))}
      </div>

      <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm font-medium">💡 <strong>Note:</strong> This is a placeholder page.</p>
        <p className="text-sm mt-2">To see real products:</p>
        <ol className="text-sm mt-2 ml-4 list-decimal">
          <li>Setup database: <code className="bg-gray-100 px-2 py-1 rounded">npx prisma db seed</code></li>
          <li>Create API routes (see docs/)</li>
          <li>Fetch products from API</li>
        </ol>
      </div>
    </div>
  )
}
