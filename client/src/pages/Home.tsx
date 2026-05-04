import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Lock, Zap, Shield, Search } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary rounded-full blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="relative z-10">
          {/* Header */}
          <header className="border-b border-border/50 backdrop-blur-sm">
            <div className="container flex items-center justify-between h-16">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3"
              >
                <Shield className="w-8 h-8 text-primary neon-glow" />
                <h1 className="text-2xl font-bold neon-glow">EVIDENCE INTELLIGENCE</h1>
              </motion.div>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                Sign In
              </Button>
            </div>
          </header>

          {/* Hero Section */}
          <section className="container py-20">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="max-w-3xl"
            >
              <h2 className="text-5xl md:text-6xl font-bold mb-6 neon-glow animate-pulse-glow">
                Investigate with Intelligence
              </h2>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                AI-powered evidence analysis, case matching, and pattern detection. Unlock insights from your investigation data with our cutting-edge intelligence platform.
              </p>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground neon-border"
              >
                Get Started
              </Button>
            </motion.div>
          </section>

          {/* Features Grid */}
          <section className="container py-20">
            <motion.h3
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold mb-12 neon-glow"
            >
              Powerful Features
            </motion.h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Lock,
                  title: "Secure Auth",
                  description: "Enterprise-grade authentication with OAuth",
                },
                {
                  icon: Zap,
                  title: "AI Analysis",
                  description: "LLM-powered evidence analysis and insights",
                },
                {
                  icon: Search,
                  title: "Smart Matching",
                  description: "Intelligent case pattern recognition",
                },
                {
                  icon: Shield,
                  title: "Role-Based",
                  description: "Granular access control and permissions",
                },
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + idx * 0.1 }}
                >
                  <Card className="glass-effect border-border/50 hover:border-primary/50 transition-colors h-full">
                    <CardHeader>
                      <feature.icon className="w-8 h-8 text-primary mb-2" />
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </section>

          {/* CTA Section */}
          <section className="container py-20 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
            >
              <h3 className="text-3xl font-bold mb-6 neon-glow">Ready to Begin?</h3>
              <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
                Sign in to explore our demo cases and start analyzing evidence with AI-powered intelligence.
              </p>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                size="lg"
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground neon-border-cyan"
              >
                Sign In Now
              </Button>
            </motion.div>
          </section>
        </div>
      </div>
    );
  }

  // Authenticated view - Dashboard
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <Shield className="w-8 h-8 text-primary neon-glow" />
            <h1 className="text-2xl font-bold neon-glow">EVIDENCE INTELLIGENCE</h1>
          </motion.div>
          <div className="text-sm text-muted-foreground">
            Welcome, <span className="text-primary font-semibold">{user?.name || user?.email}</span>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-4xl font-bold neon-glow mb-2">Dashboard</h2>
          <p className="text-muted-foreground">Manage your cases and evidence</p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Total Cases", value: "12", icon: "📋" },
            { label: "Evidence Items", value: "48", icon: "🔍" },
            { label: "Pending Analysis", value: "5", icon: "⚙️" },
            { label: "Matches Found", value: "23", icon: "🎯" },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className="glass-effect border-primary/30 hover:border-primary/60 transition-colors">
                <CardContent className="pt-6">
                  <div className="text-4xl mb-2">{stat.icon}</div>
                  <div className="text-3xl font-bold text-primary animate-counter">{stat.value}</div>
                  <p className="text-sm text-muted-foreground mt-2">{stat.label}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <Card className="glass-effect border-border/50">
              <CardHeader>
                <CardTitle>Recent Cases</CardTitle>
                <CardDescription>Your latest investigations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-4 rounded border border-border/30 hover:border-primary/50 transition-colors"
                    >
                      <div>
                        <p className="font-semibold">Case #{1000 + i}</p>
                        <p className="text-sm text-muted-foreground">Investigation Active</p>
                      </div>
                      <Link href={`/cases/${i}`}>
                        <Button variant="ghost" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="glass-effect border-secondary/30">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/cases/new">
                  <Button className="w-full bg-primary hover:bg-primary/90">
                    New Case
                  </Button>
                </Link>
                <Link href="/cases">
                  <Button variant="outline" className="w-full">
                    View All Cases
                  </Button>
                </Link>
                <Button variant="outline" className="w-full">
                  Upload Evidence
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
