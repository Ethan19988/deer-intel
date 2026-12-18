"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Card from "@/components/ui/Card";
import PageShell from "@/components/ui/PageShell";
import Panel from "@/components/ui/Panel";
import StatCard from "@/components/ui/StatCard";
import { CameraIcon, ClipboardIcon, DeerIcon, StandIcon } from "@/components/ui/FieldIcons";
import Section from "@/components/ui/Section";
import LiveWeatherPanel from "@/components/weather/LiveWeatherPanel";
import PropertyPatternReport from "@/components/properties/PropertyPatternReport";
import { buildPropertyPatternReport } from "@/lib/propertyPatterns";
import MovementScorePanel from "@/components/weather/MovementScorePanel";
import WindCompass from "@/components/weather/WindCompass";
import MoonPhaseCard from "@/components/weather/MoonPhaseCard";
import Barometer from "@/components/weather/Barometer";
import RutRibbon from "@/components/season/RutRibbon";
import SeasonRemindersCard from "@/components/season/SeasonRemindersCard";
import HuntConditionAlerts from "@/components/HuntConditionAlerts";
import StandWindGrid from "@/components/StandWindGrid";
import BestSitsLine from "@/components/stands/BestSitsLine";
import CameraAttentionLine from "@/components/cameras/CameraAttentionLine";
import BuckSlideshow from "@/components/BuckSlideshow";
import DeerHoursChart from "@/components/DeerHoursChart";
import {
  ACTIVITY_WINDOW_DAYS,
  buildHourlyActivity,
} from "@/lib/hourlyActivity";
import { useAuth } from "@/components/auth/AuthProvider";
import { getSupabaseClient } from "@/lib/supabaseClient";
import {
  fetchRegionalActivity,
  regionForPoint,
  type RegionalActivity,
} from "@/lib/sharedSightings";
import StandCheckPanel from "@/components/StandCheckPanel";
import TodayVerdictHero from "@/components/TodayVerdictHero";
import ConditionsStrip from "@/components/ConditionsStrip";
import CameraPhotoStrip from "@/components/CameraPhotoStrip";
import CollapsibleSection from "@/components/ui/CollapsibleSection";
import BackupReminderBanner from "@/components/BackupReminderBanner";
import SetupChecklist from "@/components/SetupChecklist";
import { buildSetupChecklist } from "@/lib/setupChecklist";
import { countRecords } from "@/lib/backupReminder";
import { useDeerIntelStore } from "@/lib/deerIntelStore";
import { getHuntPlannerSummary } from "@/lib/huntPlanner";
import { HYDRATION_SAFE_NOW, usePropertyToday } from "@/lib/usePropertyToday";
import { getCameraHealth } from "@/lib/cameraHealth";
import { isSitHunt } from "@/lib/standStats";
import { sitWindLabel } from "@/lib/todayVerdict";

// Below this many of your own timed photos, the regional pattern is shown.
const OWN_PHOTOS_FOR_CHART = 15;

export default function Home() {
  const state = useDeerIntelStore();
  const planner = getHuntPlannerSummary(state);
  const recommendedProperty = planner.recommendedProperty.property;
  const activeProperty =
    state.properties.find(
      (property) => property.id === state.selectedPropertyId,
    ) ??
    recommendedProperty ??
    state.properties[0];
  const activePropertyId = activeProperty?.id ?? "";
  const propertyCameras = state.cameras.filter(
    (camera) => camera.propertyId === activePropertyId,
  );
  const propertyStands = state.stands.filter(
    (stand) => stand.propertyId === activePropertyId,
  );
  const propertyPins = state.pins.filter(
    (pin) => pin.propertyId === activePropertyId,
  );
  const propertyHunts = state.hunts.filter(
    (hunt) => hunt.propertyId === activePropertyId,
  );
  const propertyCameraChecks = state.cameraChecks.filter(
    (check) => check.propertyId === activePropertyId,
  );
  const propertyPhotoRecords = state.photoRecords.filter(
    (photo) => photo.propertyId === activePropertyId,
  );
  const patternReport = buildPropertyPatternReport(
    propertyHunts,
    propertyCameraChecks,
    propertyCameras,
    propertyPhotoRecords,
  );
  const hasPatternSignal =
    patternReport.conditionInsights.length > 0 || Boolean(patternReport.hottestCamera);
  const {
    weatherPoint,
    weatherKey,
    forecast,
    forecastAsOf,
    now,
    moon,
    seasonCtx,
    verdict,
    activeSitKey,
    hitListSlides,
    heroPhoto,
    stripPhotos,
  } = usePropertyToday(activePropertyId);
  const { user } = useAuth();
  const [regionalActivity, setRegionalActivity] = useState<RegionalActivity | null>(null);

  // Regional pattern from shared, anonymous sightings (signed-in accounts).
  useEffect(() => {
    const client = getSupabaseClient();
    if (!user || !client || !weatherKey) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRegionalActivity(null);
      return;
    }
    const [lat, lng] = weatherKey.split(",").map(Number);
    let active = true;
    regionForPoint(lat, lng)
      .then((region) => fetchRegionalActivity(client, region, ACTIVITY_WINDOW_DAYS))
      .then((activity) => {
        if (active) setRegionalActivity(activity);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user, weatherKey]);

  const goodWindCount = verdict.check.rows.filter(
    (row) => row.wind.status === "good",
  ).length;
  // After mount only: "overdue" depends on today's date.
  const camerasToVisit = now
    ? propertyCameras.filter(
        (camera) => getCameraHealth(camera, propertyCameraChecks, { now }).issues.length > 0,
      ).length
    : 0;
  const currentWind = forecast?.current.windDirection;
  const hourlyActivity = buildHourlyActivity(
    propertyPhotoRecords,
    now ?? HYDRATION_SAFE_NOW,
  );
  // Until this property has a real sample of its own timed photos, show the
  // anonymous regional pattern (when there's enough of one).
  const chartActivity =
    hourlyActivity.total < OWN_PHOTOS_FOR_CHART && regionalActivity
      ? regionalActivity
      : hourlyActivity;


  return (
    <PageShell>
      <HuntConditionAlerts
        propertyId={activePropertyId}
        propertyName={activeProperty?.name ?? "This property"}
        forecast={forecast}
        verdict={verdict}
        now={now}
      />
      {/* The stand call leads; the cold front rides on the hero's chip. */}
      <TodayVerdictHero
        verdict={verdict}
        propertyName={activeProperty?.name ?? "Your ground"}
        photo={heroPhoto}
        forecastAsOf={forecastAsOf}
      />

      <div className="di-stat-row" style={todayStatsStyle}>
        <StatCard label="Good wind next sit" value={goodWindCount} icon={<StandIcon size={18} />} tone="green" href="/stands" />
        <StatCard label="Cameras to visit" value={camerasToVisit} icon={<CameraIcon size={18} />} tone={camerasToVisit ? "warning" : "neutral"} href="/cameras" />
        <StatCard label="Bucks to hunt" value={hitListSlides.length} icon={<DeerIcon size={18} />} href="/hit-list" />
        <StatCard label="Sits logged" value={propertyHunts.filter(isSitHunt).length} icon={<ClipboardIcon size={18} />} tone="neutral" href="/hunt-log" />
      </div>

      <div style={todayStackStyle}>
        {activeProperty ? (
          <SetupChecklist
            propertyName={activeProperty.name}
            items={buildSetupChecklist({
              property: activeProperty,
              stands: propertyStands,
              cameras: propertyCameras,
              pins: propertyPins,
            })}
          />
        ) : null}
        <BackupReminderBanner
          currentRecordCount={countRecords(state)}
          nowMs={now ? now.getTime() : null}
        />

        <div className="di-panel-grid">
          {propertyStands.length > 0 ? (
            <Panel title="Next sit" count={propertyStands.length} more={{ href: "/stands", label: "Stands" }}>
              <StandCheckPanel
                check={verdict.check}
                wind={verdict.wind}
                whenLabel={verdict.periodLabel}
              />
              <BestSitsLine
                days={forecast?.days ?? []}
                stands={propertyStands}
                activeKey={activeSitKey}
              />
              <StandWindGrid
                days={forecast?.days ?? []}
                stands={propertyStands}
                activeKey={activeSitKey}
                pickStandId={verdict.check.pick?.stand.id}
              />
            </Panel>
          ) : null}

          <div className="di-panel-col">
            <Panel title="Conditions">
              <ConditionsStrip
                windDirection={forecast?.current.windDirection}
                windSpeed={forecast?.current.windSpeed}
                temperature={forecast?.current.temperature}
                conditions={forecast?.current.weather}
                moon={moon}
                pressure={forecast?.pressure}
              />
              <Card as="section" variant="subtle" style={conditionsCardStyle}>
                <CollapsibleSection
                  title="All conditions"
                  description="Forecast, wind compass, moon, barometer, and movement score"
                  variant="bare"
                >
                  {/* Wind, moon and pressure show once, in the instruments below. */}
                  <LiveWeatherPanel
                    point={weatherPoint}
                    essentialsOnly
                    emptyHint={
                      activeProperty
                        ? "Set this property's center point (Properties › Edit details) to load live weather. Map pins or a camera location work too."
                        : "Add a property and set its center point to load live weather."
                    }
                  />
                  <div style={instrumentsRowStyle}>
                    {/* Graded on the verdict's next-sit wind, like the headline. */}
                    <WindCompass
                      wind={verdict.wind}
                      windSpeed={verdict.windSpeed}
                      label={sitWindLabel(verdict.period)}
                      currentWind={currentWind}
                      stands={propertyStands}
                      showStands={false}
                    />
                    <MoonPhaseCard />
                    <Barometer pressure={forecast?.pressure} />
                  </div>
                  <MovementScorePanel point={weatherPoint} />
                </CollapsibleSection>
              </Card>
            </Panel>

            <Panel title="Season" more={{ href: "/calendar", label: "Calendar" }}>
              <RutRibbon
                phase={seasonCtx.phase}
                phaseLabel={seasonCtx.phaseLabel}
                daysToPeak={seasonCtx.daysToPeak}
                propertyId={activePropertyId}
              />
              <SeasonRemindersCard now={now} point={weatherPoint} />
            </Panel>
          </div>

          {propertyCameras.length > 0 ? (
            <Panel title="Cameras" count={propertyCameras.length} more={{ href: "/cameras", label: "All cameras" }}>
              <CameraAttentionLine
                cameras={propertyCameras}
                checks={propertyCameraChecks}
                now={now}
              />
              <CameraPhotoStrip
                photos={stripPhotos}
                hideHeader
              />
            </Panel>
          ) : null}

          {hitListSlides.length > 0 ? (
            <Panel title="Hit list" count={hitListSlides.length} more={{ href: "/hit-list", label: "All bucks" }}>
              <BuckSlideshow slides={hitListSlides} hideHeader />
            </Panel>
          ) : null}

          {chartActivity.total > 0 ? (
            <Panel title="Deer movement" more={{ href: "/report", label: "Season report" }}>
              <DeerHoursChart
                activity={chartActivity}
                regional={
                  chartActivity === regionalActivity && regionalActivity
                    ? {
                        regionLabel: regionalActivity.regionLabel,
                        contributors: regionalActivity.contributors,
                      }
                    : undefined
                }
                sunriseHour={isoHour(forecast?.sunriseIso)}
                sunsetHour={isoHour(forecast?.sunsetIso)}
                nowHour={now ? now.getHours() + now.getMinutes() / 60 : undefined}
              />
            </Panel>
          ) : null}
        </div>
      </div>

      {activeProperty && hasPatternSignal ? (
        <Section eyebrow="Patterns" title="What's Been Working">
          <PropertyPatternReport report={patternReport} limit={2} />
        </Section>
      ) : null}

    </PageShell>
  );
}

/** Fractional local hour from an Open-Meteo "YYYY-MM-DDTHH:MM" time. */
function isoHour(iso: string | undefined): number | undefined {
  const [h, m] = (iso?.split("T")[1] ?? "").split(":").map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h + m / 60 : undefined;
}

const todayStackStyle: CSSProperties = {
  display: "grid",
  // min 0, not min-content, so a long line can't push the page off a phone.
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: "1rem",
  margin: "0 0 2rem",
};

const todayStatsStyle: CSSProperties = {
  marginTop: "1rem",
};

const conditionsCardStyle: CSSProperties = {
  padding: "0.25rem 1rem",
};

const instrumentsRowStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))",
  gap: "0.8rem",
  margin: "1rem 0",
};

