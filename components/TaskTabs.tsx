"use client";

import { useState } from "react";
import Avatar from "./Avatar";
import { formatHKD, formatRelative } from "@/lib/format";
import { getDict } from "@/lib/i18n";
import type { OfferView, QuestionView } from "@/lib/repository";
import type { Locale, Profile } from "@/lib/types";

function ProfileLine({ profile, locale }: { profile: Profile; locale: Locale }) {
  const dict = getDict(locale);
  return (
    <div className="profile-line">
      <Avatar name={profile.name} size={40} />
      <div>
        <div className="profile-line__name">
          {profile.name}
          {profile.idVerified ? <span className="badge">{dict.task.idVerified}</span> : null}
        </div>
        <div className="profile-line__stats">
          {profile.rating.toFixed(1)} ({dict.task.reviews(profile.reviewCount)}), {profile.completionRate}% {dict.task.completion}
          {profile.rebooked ? `, ${dict.task.rebooked(profile.rebooked)}` : ""}
        </div>
      </div>
    </div>
  );
}

export default function TaskTabs({
  offers,
  questions,
  locale,
  taskLang,
}: {
  offers: OfferView[];
  questions: QuestionView[];
  locale: Locale;
  taskLang: Locale;
}) {
  const dict = getDict(locale);
  const [tab, setTab] = useState<"offers" | "questions">("offers");

  return (
    <section className="tabs" aria-label={`${dict.task.offersTab} / ${dict.task.questionsTab}`}>
      <div className="tabs__bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "offers"}
          className={tab === "offers" ? "is-on" : ""}
          onClick={() => setTab("offers")}
        >
          {dict.task.offersTab} <span className="tabs__count">{offers.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "questions"}
          className={tab === "questions" ? "is-on" : ""}
          onClick={() => setTab("questions")}
        >
          {dict.task.questionsTab} <span className="tabs__count">{questions.length}</span>
        </button>
      </div>

      {tab === "offers" ? (
        <div role="tabpanel">
          {offers.length === 0 ? <p className="empty">{dict.task.noOffers}</p> : null}
          {offers.map((o) => (
            <article key={o.id} className="thread-item">
              <ProfileLine profile={o.tasker} locale={locale} />
              <p className="thread-item__text" lang={taskLang}>
                {o.message}
              </p>
              <div className="thread-item__meta">
                {o.price ? <span>{`${dict.task.offerPrice} ${formatHKD(o.price, locale)}`}</span> : null}
                {o.availability ? <span>{`${dict.task.availability}, ${o.availability}`}</span> : null}
                <span>{formatRelative(o.postedAt, locale)}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div role="tabpanel">
          {questions.length === 0 ? <p className="empty">{dict.task.noQuestions}</p> : null}
          {questions.map((q) => (
            <article key={q.id} className="thread-item">
              <ProfileLine profile={q.author} locale={locale} />
              <p className="thread-item__text">{q.text}</p>
              <div className="thread-item__meta">
                <span>{formatRelative(q.postedAt, locale)}</span>
              </div>
              {q.reply && q.replyAuthor ? (
                <div className="reply">
                  <div className="reply__label">{`${dict.task.posterReply}, ${q.replyAuthor.name}`}</div>
                  <p className="thread-item__text">{q.reply.text}</p>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
