import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/landing';
import { Reveal } from './Reveal';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section id="faq" className="border-b border-[#E5E7EB] bg-[#FFFFFF] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal variant="masked-heading" className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-[#181C20] sm:text-3xl">
            Frequently asked questions
          </h2>
        </Reveal>

        <Reveal delayMs={70}>
          <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className="px-4 sm:px-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#181C20] transition-colors hover:text-[#2A8C6A] sm:py-5 sm:text-base"
                  >
                    <span className="min-w-0 flex-1">{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2A8C6A]' : 'text-[#5A626A]'
                      }`}
                      strokeWidth={1.5}
                    />
                  </button>

                  <div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 pr-4 text-sm leading-relaxed text-[#5A626A] sm:pr-8">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
