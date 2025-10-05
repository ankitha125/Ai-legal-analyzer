import { motion } from "framer-motion";

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <motion.h1
        className="text-4xl font-bold text-gray-800"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Dashboard
      </motion.h1>

      <motion.div
        className="grid gap-6 md:grid-cols-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {["Documents", "Uploads", "Search"].map((item) => (
          <div
            key={item}
            className="p-6 bg-white rounded-2xl shadow hover:shadow-lg transition-all"
          >
            <h2 className="text-xl font-semibold mb-2">{item}</h2>
            <p className="text-gray-500">View and manage your {item.toLowerCase()} here.</p>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
