"use client"

import { useEffect, useRef } from "react"

export default function EquipmentSlider() {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = scrollRef.current
    if (!container) return

    const interval = setInterval(() => {
      container.scrollBy({
        left: 350,
        behavior: "smooth",
      })

      if (
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth - 10
      ) {
        container.scrollTo({ left: 0, behavior: "smooth" })
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="mt-16">

      {/*<h3 className="text-3xl font-semibold text-center text-teal-700 mb-8">
        Our Advanced Equipment
      </h3>*/}

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scroll-smooth no-scrollbar"
      >
        <img src="/images/img1.jpg" className="w-[420px] h-72 object-cover flex-shrink-0" />
        <img src="/images/img2.jpg" className="w-[420px] h-72 object-cover flex-shrink-0" />
        <img src="/images/img3.jpg" className="w-[420px] h-72 object-cover flex-shrink-0" />
        <img src="/images/img4.jpg" className="w-[420px] h-72 object-cover flex-shrink-0" />
        <img src="/images/img5.jpg" className="w-[420px] h-72 object-cover flex-shrink-0" />
        <img src="/images/img6.jpg" className="w-[420px] h-72 object-cover flex-shrink-0" />
      </div>

    </div>
  )
}
