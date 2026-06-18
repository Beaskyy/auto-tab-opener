"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ExternalLink, Play, Square, AlertCircle } from "lucide-react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(10);
  const [tabsOpened, setTabsOpened] = useState<number>(0);
  const [simulateNewUser, setSimulateNewUser] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  const startLoop = () => {
    if (!url) return;
    
    // Ensure the URL has a protocol
    let finalUrl = url;
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = "https://" + finalUrl;
      setUrl(finalUrl);
    }

    setIsActive(true);
    setTimeLeft(10);
    setTabsOpened(0);
    
    intervalRef.current = setInterval(() => {
      let urlToOpen = finalUrl;
      
      if (simulateNewUser) {
        try {
          const urlObj = new URL(finalUrl);
          // Append a unique random string to bypass caching and look like a new visit
          urlObj.searchParams.set("_session", Math.random().toString(36).substring(2, 15) + Date.now().toString(36));
          urlToOpen = urlObj.toString();
        } catch (e) {
          // Fallback if URL parsing fails
        }
      }

      window.open(urlToOpen, "_blank", "noopener,noreferrer");
      setTabsOpened((prev) => prev + 1);
      
      setTimeLeft(10);
    }, 10000);

    countdownRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) return 10;
        return prev - 1;
      });
    }, 1000);
  };

  const stopLoop = () => {
    setIsActive(false);
    setTimeLeft(10);
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4 font-sans relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-200 via-zinc-50 to-zinc-50 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-950 -z-10"></div>
      
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />

      <Card className="w-full max-w-md shadow-2xl border-zinc-200/60 dark:border-zinc-800/60 backdrop-blur-xl bg-white/80 dark:bg-zinc-900/80 z-10">
        <CardHeader className="space-y-1 pb-6">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
            <ExternalLink className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-3xl font-extrabold tracking-tight">Auto Tab Opener</CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400 text-base">
            Automatically opens a URL in a new tab every 10 seconds.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <label htmlFor="url" className="text-sm font-semibold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-zinc-700 dark:text-zinc-300">
              Target URL
            </label>
            <Input
              id="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isActive}
              className="h-12 text-base transition-all duration-200 focus-visible:ring-primary/30 border-zinc-300 dark:border-zinc-700"
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="checkbox"
              id="simulate"
              checked={simulateNewUser}
              onChange={(e) => setSimulateNewUser(e.target.checked)}
              disabled={isActive}
              className="w-4 h-4 rounded border-zinc-300 text-primary focus:ring-primary/30"
            />
            <label
              htmlFor="simulate"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-zinc-600 dark:text-zinc-400 cursor-pointer"
            >
              Simulate New Visitor (Bypass Cache)
            </label>
          </div>

          {isActive && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex flex-col items-center justify-center space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500 shadow-sm">
              <div className="flex w-full justify-between items-center text-sm font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider px-2">
                <span>Next tab in</span>
                <span className="text-primary font-bold">Opened: {tabsOpened}</span>
              </div>
              <div className="text-5xl font-mono font-black tracking-tighter text-primary drop-shadow-sm">
                00:{timeLeft.toString().padStart(2, '0')}
              </div>
              <div className="flex flex-col items-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-500 mt-2 bg-amber-500/10 px-3 py-2 rounded-xl text-center">
                <div className="flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>Ensure pop-ups are allowed</span>
                </div>
                <span className="opacity-80">Browsers control focus behavior. If it steals your focus, there is no way to prevent it programmatically when using real tabs. Also, check your address bar for blocked popups!</span>
              </div>
            </div>
          )}
        </CardContent>
        
        <CardFooter className="flex gap-3 pt-4 pb-6">
          {!isActive ? (
            <Button 
              className="w-full h-12 text-base font-semibold transition-all duration-300 shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5" 
              onClick={startLoop}
              disabled={!url}
              size="lg"
            >
              <Play className="w-5 h-5 mr-2" fill="currentColor" />
              Start Opening
            </Button>
          ) : (
            <Button 
              className="w-full h-12 text-base font-semibold transition-all duration-300 shadow-lg hover:shadow-destructive/25 hover:-translate-y-0.5" 
              onClick={stopLoop}
              variant="destructive"
              size="lg"
            >
              <Square className="w-5 h-5 mr-2" fill="currentColor" />
              Stop
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
