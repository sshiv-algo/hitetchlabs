import EquipmentSlider from "./components/EquipmentSlider"
export default function Home() {
  return (
    <main className="bg-slate-50 text-slate-900 pt-20">


      {/* HERO SECTION */}
      <section
  id="home"
  className="min-h-screen flex items-center justify-center px-6 bg-gradient-to-br from-teal-600 via-teal-700 to-teal-800 text-white"
>
  <div className="max-w-4xl text-center space-y-8">

    <h1 className="text-4xl md:text-6xl font-bold leading-tight">
      Smart Diagnostic Care,
      <span className="block mt-2">Delivered with Precision.</span>
    </h1>

    <p className="text-lg md:text-xl text-teal-100">
      Certified professionals. Advanced equipment.  
      Fast reports & home sample collection.
    </p>

    {/* Buttons */}
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <a
        href="#book"
        className="bg-white text-teal-700 px-8 py-3 rounded-xl font-semibold hover:bg-gray-100 transition"
      >
        Book a Test
      </a>

      <a
        href="tel:+919526768089"
        className="bg-green-500 px-8 py-3 rounded-xl font-semibold hover:bg-green-600 transition"
      >
        Call Now
      </a>
    </div>

    {/* Stats */}
    <div className="flex justify-center gap-10 pt-8 text-teal-100">
      <div>
        <p className="text-2xl font-bold text-white">100K+</p>
        <p className="text-sm">Patients Served</p>
      </div>
      <div>
        <p className="text-2xl font-bold text-white">15+</p>
        <p className="text-sm">Diagnostic Tests</p>
      </div>
      <div>
        <p className="text-2xl font-bold text-white">2</p>
        <p className="text-sm">Branches</p>
      </div>
    </div>

  </div>
</section>



      {/* SERVICES SECTION */}
      <section id="tests" className="py-24 px-6 bg-slate-50">
        <h2 className="text-2xl font-bold text-center mb-10">
          Our Popular Tests
        </h2>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            "Blood Test",
            "Diabetes Test",
            "Thyroid Profile",
            "Full Body Checkup",
            "Home Sample Collection",
            "ECG Test",
          ].map((service, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition"
            >
              <h3 className="text-lg font-semibold">{service}</h3>
              <p className="mt-2 text-sm text-gray-600">
                Accurate testing with certified lab professionals.
              </p>
            </div>
          ))}
        </div>
      </section>
      {/* ABOUT SECTION */}
<section id="about" className="py-24 px-6 bg-white">
  <div className="max-w-5xl mx-auto text-center">
    <h2 className="text-3xl font-bold text-teal-700 mb-6">
      About HitechLabs
    </h2>
    <p className="text-gray-700 leading-relaxed">
      HitechLabs Diagnostics is a certified medical laboratory providing
      accurate and affordable diagnostic services. We use advanced equipment
      and experienced professionals to ensure reliable results and patient satisfaction.
    </p>
   {/* Equipment Row */}
<EquipmentSlider />

  </div>
</section>
{/* CONTACT SECTION */}
{/* BOOK TEST SECTION */}
<section id="book" className="py-24 px-6 bg-teal-50">
  <div className="max-w-3xl mx-auto">

    <h2 className="text-3xl font-bold text-center text-teal-700 mb-10">
      Book a Test
    </h2>

    <form
      action="https://formspree.io/f/mldnprwe"
      method="POST"
      className="space-y-6"
    >
      <input
        type="text"
        name="name"
        placeholder="Full Name"
        required
        className="w-full border p-3 rounded-lg"
      />

      <input
        type="tel"
        name="phone"
        placeholder="Phone Number"
        required
        className="w-full border p-3 rounded-lg"
      />

      <select
        name="test"
        required
        className="w-full border p-3 rounded-lg"
      >
        <option value="">Select Test</option>
        <option>Blood Test</option>
        <option>Diabetes Test</option>
        <option>Thyroid Test</option>
        <option>Full Body Checkup</option>
      </select>

      <input
        type="date"
        name="date"
        required
        className="w-full border p-3 rounded-lg"
      />

      <textarea
        name="address"
        placeholder="Address"
        required
        className="w-full border p-3 rounded-lg"
      ></textarea>

      <button
        type="submit"
        className="w-full bg-teal-600 text-white py-4 rounded-xl font-semibold hover:bg-teal-700 transition shadow-lg"

      >
        Submit Booking
      </button>

    </form>

  </div>
</section>


{/* branch SECTION */}
<section id="contact" className="py-24 px-6 bg-slate-50">
  <div className="max-w-5xl mx-auto text-center">
    <h2 className="text-3xl font-bold text-teal-700 mb-6">
      Contact & Branches
    </h2>

    <p className="text-gray-700 mb-8">
      Phone: +91 9526768089 <br />
      Email: ssh.shivadev@protonmail.com
    </p>

    <div className="grid gap-6 md:grid-cols-2">
      <div className="bg-white shadow rounded-xl p-6">
        <h3 className="font-semibold text-teal-700">Main Branch</h3>
        {/*map*/}
  <div className="mt-4">
  <iframe
    src="https://www.google.com/maps?q=MG+Road+Kochi&output=embed"
    width="100%"
    height="200"
    className="rounded-lg border"
    loading="lazy"
  ></iframe>
  <a
  href="https://maps.app.goo.gl/zMM5PTmuYH5azz6A8"
  target="_blank"
  rel="noopener noreferrer"
  className="text-teal-600 text-sm font-medium mt-2 inline-block hover:underline"
>
  Open in Google Maps →
</a>

</div>

        <p className="text-sm mt-2">
          Muhamma, Alappuzha <br />
          06:30 AM – 07:30 PM
        </p>
      </div>

      <div className="bg-white shadow rounded-xl p-6">
        <h3 className="font-semibold text-teal-700">Second Branch</h3>
{/*map*/}
  <div className="mt-4">
  <iframe
    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3933.9295131969757!2d76.3155443!3d9.601338!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b08872c3a46fc99%3A0x517180cff502a1cb!2sHiTech%20Lab%20-%20ECG%20and%20blood%20testing%20Lab!5e0!3m2!1sen!2sin!4v1770885243005!5m2!1sen!2sin"
    width="100%"
    height="200"
    className="rounded-lg border"
    loading="lazy"
  ></iframe>
  <a
  href="https://maps.app.goo.gl/zMM5PTmuYH5azz6A8"
  target="_blank"
  rel="noopener noreferrer"
  className="text-teal-600 text-sm font-medium mt-2 inline-block hover:underline"
>
  Open in Google Maps →
</a>

</div>

        <p className="text-sm mt-2">
          Mararikulam <br />
          06:30 AM – 07:30 PM
        </p>
      </div>
    </div>
  </div>
</section>
{/* FOOTER */}
<footer className="bg-slate-900 text-white py-8 px-6">
  <div className="max-w-6xl mx-auto text-center">

    <h3 className="text-lg font-semibold mb-2">
      Hi-techLabs Diagnostics
    </h3>

    <p className="text-sm text-gray-400 mb-4">
      Accurate. Affordable. Trusted.
    </p>

    <p className="text-xs text-gray-500">
      © {new Date().getFullYear()} Hi-techLabs Diagnostics. All rights reserved.
    </p>

  </div>
</footer>



    </main>
  )
}
