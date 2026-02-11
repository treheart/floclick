"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckIcon } from "@/components/ui/icons";
import learningPathContent from "@/content/learning-path.json";
import { decodeQuizData } from "@/lib/answer-encoding";
import { LinkedinIcon, Play } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

const loadingMessages = learningPathContent.loading.messages;


function LoadingScreen({ progress, message }: { progress: number; message: string }) {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="relative w-48 h-48 mb-8 rounded-full overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
        >
          <source src="/thinking.mp4" type="video/mp4" />
        </video>
      </div>
      <p className="text-lg md:text-xl text-gray-700 mb-8 text-center animate-pulse">
        {message}
      </p>
      <div className="w-full max-w-md px-4">
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%`, backgroundColor: '#FA709AFF' }}
          />
        </div>
        <p className="text-center text-gray-500 mt-3 font-medium">{progress}%</p>
      </div>
    </div>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

function ClockIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

// Star icon for testimonials
function StarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2.248l2.898 5.873 6.482.943-4.69 4.57 1.107 6.453L12 17.77l-5.797 3.017 1.107-6.453-4.69-4.57 6.482-.943L12 2.248z" />
    </svg>
  );
}


// Countdown Timer Component
function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    // Initialize timer on client side only
    const STORAGE_KEY = '_lp_ts';
    const DURATION_KEY = '_lp_td';

    const getRandomDuration = () => {
      // Start at 4 minutes 59 seconds (299 seconds)
      return 299;
    };

    // Get or set start time and duration
    let startTime = sessionStorage.getItem(STORAGE_KEY);
    let duration = sessionStorage.getItem(DURATION_KEY);

    if (!startTime || !duration) {
      startTime = Date.now().toString();
      duration = getRandomDuration().toString();
      sessionStorage.setItem(STORAGE_KEY, startTime);
      sessionStorage.setItem(DURATION_KEY, duration);
    }

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - parseInt(startTime!)) / 1000);
      const remaining = Math.max(0, parseInt(duration!) - elapsed);

      // If timer expired, reset with new random duration
      if (remaining === 0) {
        const newStartTime = Date.now().toString();
        const newDuration = getRandomDuration().toString();
        sessionStorage.setItem(STORAGE_KEY, newStartTime);
        sessionStorage.setItem(DURATION_KEY, newDuration);
        startTime = newStartTime;
        duration = newDuration;
        setTimeLeft(parseInt(newDuration));
      } else {
        setTimeLeft(remaining);
      }
    };

    // Initial update
    updateTimer();

    // Update every second
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, []);

  if (timeLeft === null) {
    return <>15:00</>;
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  return <>{formattedTime}</>;
}

function LearningPathContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const [isLoading, setIsLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const duration = 4000;
    const interval = 50;
    const increment = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment + Math.random() * 0.5;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsLoading(false), 300);
          return 100;
        }
        return Math.min(next, 100);
      });
    }, interval);

    const messageTimer = setInterval(() => {
      setProgress((currentProgress) => {
        const newIndex = Math.min(
          Math.floor(currentProgress / 20),
          loadingMessages.length - 1
        );
        setMessageIndex(newIndex);
        return currentProgress;
      });
    }, 100);

    return () => {
      clearInterval(timer);
      clearInterval(messageTimer);
    };
  }, []);

  if (isLoading) {
    return <LoadingScreen progress={Math.round(progress)} message={loadingMessages[messageIndex]} />;
  }

  const { name } = decodeQuizData(id);

  return (
    <div className="min-h-screen bg-white">
      {/* Fixed Countdown Header with Social Links */}
      <div className="fixed top-0 left-0 right-0 z-50">
        <div className="text-black py-4 px-4 bg-primary shadow-sm" >
          <div className="relative flex items-center justify-between md:justify-center max-w-7xl mx-auto">

            {/* Timer - Left */}
            <div className="flex items-center gap-2 md:gap-3">
              <ClockIcon className="w-5 h-5 text-white stroke-[2.5]" />
              <span className="text-sm text-white md:text-base font-bold hidden sm:inline">{learningPathContent.timer.label}</span>
              <span className="text-lg text-white md:text-xl font-black"><CountdownTimer /></span>
            </div>

            {/* Right Section: Socials + Button */}
            <div className="flex items-center gap-4 md:gap-6 md:absolute md:right-0">
              {/* Social Links */}
              <div className="flex items-center gap-3">
                <a href={learningPathContent.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-white hover:text-white/80 transition-colors">
                  <LinkedinIcon className="w-5 h-5" />
                </a>

                <a href={learningPathContent.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="text-white hover:text-white/80 transition-colors">
                  <YoutubeIcon className="w-5 h-5" />
                </a>
                <a href={learningPathContent.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-white hover:text-white/80 transition-colors">
                  <InstagramIcon className="w-5 h-5" />
                </a>
              </div>

              {/* Button */}
              <Button
                onClick={() => window.open(learningPathContent.bookingCta.link, '_blank')}
                className="bg-[#e6c510] hover:bg-[#e6c510]/80 text-white font-bold h-9 px-5 text-sm rounded-lg whitespace-nowrap"
              >
                {learningPathContent.timer.button}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center w-full max-w-5xl mx-auto px-4 py-8 " style={{ paddingTop: '100px' }}>

        {/* Header Section (Logo + Headline) */}
        <div className="text-center space-y-2 animate-fade-in-up">
          <div className="flex justify-center">
            <Image
              src={learningPathContent.hero.image}
              alt="Logo"
              width={180}
              height={180}
              className="object-contain"
            />
          </div>
          <h1 className="text-3xl  font-bold leading-tight">
            {learningPathContent.hero.headline}
          </h1>
          <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {learningPathContent.hero.description.replace("{name}", name)}
          </p>
        </div>

        {/* Booking CTA Section */}
        <div
          id="booking-section"
          className="w-full  opacity-0 animate-fade-in-up"
          style={{ animationDelay: "0.2s", animationFillMode: "forwards" }}
        >
          <div className="w-full max-w-3xl mx-auto text-center space-y-6 py-8 px-6 bg-gradient-to-b from-gray-50/50 to-white rounded-[3rem]">
            <div className="space-y-4">
              <h3 className="text-4xl  font-black text-gray-900 tracking-tight leading-[1.1]">
                {learningPathContent.bookingCta.title}
              </h3>
              <p className="text-xl md:text-2xl text-gray-500 font-medium max-w-2xl mx-auto">
                {learningPathContent.bookingCta.subtitle}
              </p>
            </div>

            <div className="flex flex-col items-center space-y-8">
              <Button
                onClick={() => window.open(learningPathContent.bookingCta.link, '_blank')}
                className="group relative w-full sm:w-auto h-20 px-12 text-2xl font-bold text-white rounded-full shadow-[0_10px_40px_-10px_rgba(237,48,69,0.5)] transition-all hover:scale-105 hover:shadow-[0_20px_40px_-10px_rgba(237,48,69,0.6)]"
                style={{ background: 'linear-gradient(135deg, #ED3045 0%, #F6663F 100%)' }}
              >
                <span className="relative z-10 flex items-center gap-3">
                  {learningPathContent.bookingCta.button}
                  <svg className="w-6 h-6 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Button>

              <p className="text-base text-gray-400 font-medium">
                {learningPathContent.bookingCta.notReadyText}{" "}
                <a href="#" className="text-gray-600 underline decoration-gray-300 hover:text-black hover:decoration-black transition-all">
                  {learningPathContent.bookingCta.notReadyLink}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* YouTube Section */}
        <div
          className="w-full mt-8 text-center opacity-0 animate-fade-in-up"
          style={{ animationDelay: "0.4s", animationFillMode: "forwards" }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{learningPathContent.youtube.heading}</h2>
          <p className="text-lg text-muted-foreground mb-10">{learningPathContent.youtube.subheading}</p>

          <div className="w-full max-w-3xl mx-auto aspect-video rounded-2xl overflow-hidden shadow-2xl mb-10 bg-gray-100 relative">
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/IoteS3zZv08?si=m5lpd9WA6khECpJY"
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            ></iframe>
          </div>

          <Button
            onClick={() => window.open(learningPathContent.youtube.channelUrl, '_blank')}
            className="h-12 px-8 text-lg font-bold bg-[#FF0000] hover:bg-[#CC0000] text-white rounded-full shadow-lg transition-transform hover:scale-105"
          >
            <Play className="w-5 h-5 mr-1 fill-current" />
            {learningPathContent.youtube.button}
          </Button>
        </div>


        {/* Testimonials */}
        <div
          className="w-full mt-24 max-w-7xl mx-auto px-4 opacity-0 animate-fade-in-up"
          style={{ animationDelay: "0.6s", animationFillMode: "forwards" }}
        >
          <div className="flex flex-col items-center space-y-12">
            {/* Heading Section */}
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <h2 className="text-4xl md:text-5xl font-black text-gray-900 leading-tight">
                {learningPathContent.testimonials.heading}
              </h2>
              <p className="text-lg text-gray-500 leading-relaxed">
                Join hundreds of founders and designers who have transformed their careers with our proven strategies. Real results from real people.
              </p>
            </div>

            {/* Reviews Grid - Horizontal Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full">
              {learningPathContent.testimonials.items.map((testimonial, index) => (
                <div
                  key={index}
                  className="flex flex-col p-5 bg-white rounded-3xl shadow-lg border border-gray-100 transition-all hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden group h-full"
                >
                  {/* Decorative Bar */}
                  <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${index === 1
                    ? 'bg-gradient-to-b from-[#8B5CF6] to-[#3B82F6]' // Purple/Blue for middle
                    : 'bg-gray-100 group-hover:bg-gray-200'
                    }`} />

                  {/* Header: Avatar + Info */}
                  <div className="flex items-center gap-3 mb-3 pl-3">
                    <div className="shrink-0">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-lg font-bold text-gray-500 border-2 border-white shadow-sm">
                        {testimonial.name.charAt(0)}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-gray-900 leading-tight">{testimonial.name}</h4>
                      <span className="text-xs text-gray-500 font-medium block mb-1">{testimonial.role}</span>
                      <div className="flex gap-0.5 text-yellow-500">
                        {[...Array(5)].map((_, i) => (
                          <StarIcon key={i} className="w-3.5 h-3.5" />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quote Content */}
                  <div className="relative pl-3 grow">
                    {/* decorative quote mark */}
                    <div className="absolute -top-1 -left-1 text-gray-100 -z-10 transform -translate-x-1 -translate-y-1">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor" className="opacity-50">
                        <path d="M14.017 21L14.017 18C14.017 16.0547 15.352 14 17.0703 14H19.5V8H15.4844C15.0273 8 14.6367 7.60938 14.6367 7.15234V3H21.5V14H19.5C18.1133 14 17.5156 15.6562 17.5156 16.5C17.5156 17.3438 18.0664 18 18.9102 18H19.9648V21H14.017ZM8.01953 21V18C8.01953 16.0547 9.35547 14 11.0742 14H13.5V8H9.48828C9.03125 8 8.64062 7.60938 8.64062 7.15234V3H15.5V14H13.5C12.1133 14 11.5156 15.6562 11.5156 16.5C11.5156 17.3438 12.0664 18 12.9102 18H13.9648V21H8.01953Z" />
                      </svg>
                    </div>
                    <p className="text-gray-600 leading-relaxed text-sm italic relative z-10">
                      "{testimonial.quote}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <Card
          className="w-full mt-24 border-none rounded-ms shadow-2xl text-white overflow-hidden opacity-0 animate-fade-in-up"
          style={{
            animationDelay: "0.8s",
            animationFillMode: "forwards",
            background: 'linear-gradient(135deg,#F99C24 0% , #F6663F 40%, #ED3045 70%)'
          }}
        >
          <CardContent className="p-10  text-center space-y-3">
            <h2 className="text-4xl font-bold tracking-tight leading-tight">
              {learningPathContent.finalCta.heading.replace("{name}", name)}
            </h2>
            <p className="text-md  text-white/90 max-w-xl mx-auto font-medium">
              {learningPathContent.finalCta.subheading}
            </p>
            <div className="flex flex-col items-center gap-8 pt-4">
              <Button
                onClick={() => window.open(learningPathContent.bookingCta.link, '_blank')}
                className="w-full sm:w-auto h-16 px-12 text-xl font-bold bg-white text-[#ED3045] hover:bg-gray-50 hover:scale-105 transition-all shadow-xl rounded-full"
              >
                {learningPathContent.finalCta.button}
              </Button>
              <a href="#" className="text-base text-white/80 hover:text-white underline decoration-white/30 hover:decoration-white transition-all">
                {learningPathContent.finalCta.notReadyLink}
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p
          className="text-xs md:text-sm text-muted-foreground text-center mt-12 opacity-0 animate-fade-in"
          style={{ animationDelay: "1.0s", animationFillMode: "forwards" }}
        >
          {learningPathContent.labels.footer}
        </p>
      </div>
    </div>
  );
}

export default function LearningPathPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="animate-pulse text-muted-foreground">{learningPathContent.loading.suspenseFallback}</div>
        </div>
      }
    >
      <LearningPathContent />
    </Suspense>
  );
}
