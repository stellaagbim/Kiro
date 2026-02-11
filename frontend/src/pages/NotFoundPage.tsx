import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-lg"
      >
        <motion.div
          className="text-8xl font-display font-bold gradient-text mb-4"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          404
        </motion.div>
        <h1 className="text-2xl font-display font-bold mb-3">
          Lost in the void
        </h1>
        <p className="text-kiro-muted mb-8">
          This page does not exist. Maybe it was isekai'd to another world.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            to="/"
            className="flex items-center gap-2 px-5 py-2.5 bg-kiro-accent hover:bg-kiro-accent/80 rounded-lg text-sm font-medium transition-colors"
          >
            <Home size={16} />
            Back Home
          </Link>
          <Link
            to="/search"
            className="flex items-center gap-2 px-5 py-2.5 bg-kiro-card border border-kiro-border hover:border-kiro-accent/50 rounded-lg text-sm font-medium transition-colors"
          >
            <Search size={16} />
            Search Instead
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
