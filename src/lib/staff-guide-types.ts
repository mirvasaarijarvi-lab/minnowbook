export type GuideLanguage = "en" | "fi" | "sv";

export type GuideIconName = string;

export type GuideContentData = {
  title: string;
  subtitle: string;
  printBtn: string;
  back: string;
  tierOverview: {
    heading: string;
    tiers: { name: string; price: string; features: string[] }[];
  };
  sections: {
    icon: GuideIconName;
    title: string;
    steps: string[];
    tip?: string;
    mockupId: string;
  }[];
};
