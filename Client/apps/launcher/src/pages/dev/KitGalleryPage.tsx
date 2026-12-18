/*
 * Component gallery – development builds only (the route does not exist in release builds,
 * see app/router.tsx). It shows every UI kit part in all variants for visual review.
 * Labels are plain English on purpose: this page is a developer tool, never shown to users,
 * and contains no content data (no names, servers or numbers presented as real).
 */
import { Icon } from "@/components/ui/Icon";
import { type ReactNode, useState } from "react";

import { Badge, type BadgeTone, TagBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox } from "@/components/ui/Checkbox";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Modal, type ModalSize } from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SearchInput } from "@/components/ui/SearchInput";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { Slider } from "@/components/ui/Slider";
import { Spinner } from "@/components/ui/Spinner";
import { SplitButton } from "@/components/ui/SplitButton";
import { Switch } from "@/components/ui/Switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { TextField } from "@/components/ui/TextField";
import { toast } from "@/components/ui/toast-store";
import type { ControlSize, Tone, Variant } from "@/components/ui/tone";
import { Tooltip } from "@/components/ui/Tooltip";

const TONES: readonly Tone[] = ["accent", "neutral", "success", "warning", "danger"];
const VARIANTS: readonly Variant[] = ["default", "flat", "3d", "ghost"];
const SIZES: readonly ControlSize[] = ["xs", "sm", "md", "lg", "xl"];
const BADGE_TONES: readonly BadgeTone[] = ["primary", "neutral", "success", "warning", "danger"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-display text-xl tracking-wide text-white text-shadow-hard">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="w-24 shrink-0 font-mono text-[11px] text-white/50">{label}</span>
      {children}
    </div>
  );
}

function ButtonsSection() {
  return (
    <Section title="Button">
      {VARIANTS.map((variant) => (
        <Row key={variant} label={variant}>
          {TONES.map((tone) => (
            <Button key={tone} variant={variant} tone={tone}>
              {tone}
            </Button>
          ))}
        </Row>
      ))}
      <Row label="sizes">
        {SIZES.map((size) => (
          <Button key={size} variant="3d" size={size}>
            {size}
          </Button>
        ))}
      </Row>
      <Row label="states">
        <Button icon={<Icon icon="solar:add-circle-bold" width={16} height={16} />}>
          Icon left
        </Button>
        <Button
          icon={<Icon icon="solar:alt-arrow-right-bold" width={16} height={16} />}
          iconPosition="right"
        >
          Icon right
        </Button>
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
        <Button variant="3d" disabled>
          3D disabled
        </Button>
      </Row>
    </Section>
  );
}

function IconButtonsSection() {
  return (
    <Section title="IconButton">
      {VARIANTS.map((variant) => (
        <Row key={variant} label={variant}>
          {SIZES.map((size) => (
            <IconButton
              key={size}
              variant={variant}
              size={size}
              label={`${variant} ${size}`}
              icon={
                <Icon
                  icon="solar:settings-minimalistic-bold"
                  width={size === "xs" ? 16 : 20}
                  height={size === "xs" ? 16 : 20}
                />
              }
            />
          ))}
          <IconButton
            variant={variant}
            label="active"
            active
            icon={<Icon icon="solar:box-bold" width={16} height={16} />}
          />
          <IconButton
            variant={variant}
            tone="danger"
            label="danger"
            icon={<Icon icon="solar:trash-bin-trash-bold" width={16} height={16} />}
          />
        </Row>
      ))}
      <Row label="badge">
        <IconButton
          variant="default"
          label="badge"
          badge={3}
          icon={<Icon icon="solar:bell-bold" width={16} height={16} />}
        />
        <IconButton
          variant="default"
          label="badge 99+"
          badge={120}
          icon={<Icon icon="solar:bell-bold" width={16} height={16} />}
        />
      </Row>
    </Section>
  );
}

function SplitButtonsSection() {
  const menu = (
    <>
      <DropdownMenuItem icon={<Icon icon="solar:play-bold" width={14} height={14} />}>
        Menu item
      </DropdownMenuItem>
      <DropdownMenuItem
        icon={<Icon icon="solar:download-minimalistic-bold" width={14} height={14} />}
      >
        Another item
      </DropdownMenuItem>
      <DropdownMenuItem
        icon={<Icon icon="solar:trash-bin-trash-bold" width={14} height={14} />}
        destructive
      >
        Destructive item
      </DropdownMenuItem>
    </>
  );
  return (
    <Section title="SplitButton">
      <Row label="md / lg">
        <SplitButton label="Action" menu={menu} menuLabel="More" />
        <SplitButton
          label="Action"
          subtitle="subtitle line"
          size="lg"
          menu={menu}
          menuLabel="More"
        />
        <SplitButton label="No menu" size="lg" />
        <SplitButton label="Danger" tone="danger" menu={menu} menuLabel="More" />
      </Row>
      <Row label="hero">
        <SplitButton
          label="Start"
          subtitle="subtitle line"
          size="hero"
          menu={menu}
          menuLabel="More"
        />
      </Row>
      <Row label="states">
        <SplitButton label="Loading" size="lg" loading menu={menu} menuLabel="More" menuDisabled />
        <SplitButton
          label="Progress"
          size="lg"
          progress={0.42}
          loading
          menu={menu}
          menuLabel="More"
        />
        <SplitButton label="Disabled" size="lg" disabled menu={menu} menuLabel="More" />
      </Row>
    </Section>
  );
}

function CardsSection() {
  return (
    <Section title="Card">
      <div className="grid grid-cols-4 gap-4">
        {(["default", "flat", "3d"] as const).map((variant) => (
          <Card key={variant} variant={variant} className="p-4">
            <p className="font-display text-white">{variant}</p>
            <p className="mt-1 text-small text-white/60">Static surface</p>
          </Card>
        ))}
        <Card variant="3d" interactive tabIndex={0} className="p-4">
          <p className="font-display text-white">interactive</p>
          <p className="mt-1 text-small text-white/60">Hover and press</p>
        </Card>
        {TONES.slice(1).map((tone) => (
          <Card key={tone} tone={tone} variant="3d" className="p-4">
            <p className="font-display text-white">{tone}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function OverlaysSection() {
  const [modal, setModal] = useState<{ size: ModalSize; raised: boolean } | null>(null);
  return (
    <Section title="Modal · Toast · Tooltip">
      <Row label="modal">
        {(["sm", "md", "lg", "xl"] as const).map((size) => (
          <Button key={size} onClick={() => setModal({ size, raised: false })}>
            {size}
          </Button>
        ))}
        <Button variant="3d" onClick={() => setModal({ size: "md", raised: true })}>
          raised
        </Button>
      </Row>
      <Row label="toast">
        <Button onClick={() => toast.info("Info toast", "Second line with details.")}>info</Button>
        <Button tone="success" onClick={() => toast.success("Success toast")}>
          success
        </Button>
        <Button
          tone="danger"
          onClick={() =>
            toast.error("Error toast", "Second line with details.", {
              label: "Action",
              onClick: () => undefined,
            })
          }
        >
          error
        </Button>
      </Row>
      <Row label="tooltip">
        <Tooltip content="Tooltip below">
          <Button tone="neutral">bottom</Button>
        </Tooltip>
        <Tooltip content="Tooltip on the right" side="right">
          <Button tone="neutral">right</Button>
        </Tooltip>
      </Row>
      {modal !== null && (
        <Modal
          open
          onOpenChange={(open) => {
            if (!open) setModal(null);
          }}
          title={`Modal ${modal.size}`}
          description="Optional description line"
          header={<Icon icon="solar:box-bold" width={22} height={22} />}
          size={modal.size}
          raised={modal.raised}
          footer={
            <>
              <Button tone="neutral" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button variant="3d" onClick={() => setModal(null)}>
                Confirm
              </Button>
            </>
          }
        >
          <p className="text-body text-white/80">
            Esc, the close button and a click on the backdrop close the dialog.
          </p>
        </Modal>
      )}
    </Section>
  );
}

function InputsSection() {
  const [segment, setSegment] = useState<"one" | "two" | "three">("one");
  const [select, setSelect] = useState<string | null>(null);
  const [switches, setSwitches] = useState(true);
  const [check, setCheck] = useState(true);
  const [slider, setSlider] = useState(40);
  return (
    <Section title="Inputs">
      <div className="grid grid-cols-2 gap-6">
        <div className="flex flex-col gap-3">
          <SearchInput placeholder="Search…" size="xs" />
          <SearchInput placeholder="Search…" />
          <SearchInput placeholder="Search…" size="md" />
          <SearchInput placeholder="Disabled" disabled />
        </div>
        <div className="flex flex-col gap-3">
          <TextField label="Text field" placeholder="Placeholder" hint="Hint line" />
          <TextField label="With error" defaultValue="Value" error="Error message" />
          <TextField label="Disabled" placeholder="Disabled" disabled />
          <Select
            label="Select"
            value={select}
            onChange={setSelect}
            placeholder="Choose…"
            options={[
              { value: "a", label: "Option A" },
              { value: "b", label: "Option B", hint: "hint" },
            ]}
          />
        </div>
      </div>
      <Row label="segmented">
        <SegmentedControl
          label="Segmented"
          value={segment}
          onChange={setSegment}
          options={[
            { value: "one", label: "One" },
            { value: "two", label: "Two" },
            { value: "three", label: "Three", disabled: true, tooltip: "Disabled option" },
          ]}
        />
      </Row>
      <Row label="switch">
        {(["sm", "md", "lg"] as const).map((size) => (
          <Switch
            key={size}
            size={size}
            label={size}
            checked={switches}
            onCheckedChange={setSwitches}
          />
        ))}
        <Switch label="disabled" checked={false} onCheckedChange={() => undefined} disabled />
      </Row>
      <Row label="checkbox">
        <Checkbox
          label="Checkbox"
          description="Description line"
          checked={check}
          onCheckedChange={setCheck}
        />
      </Row>
      <Row label="slider">
        <Slider
          label="Slider"
          value={slider}
          min={0}
          max={100}
          step={1}
          onChange={setSlider}
          className="w-80"
        />
      </Row>
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">Tab one</TabsTrigger>
          <TabsTrigger value="two">Tab two</TabsTrigger>
          <TabsTrigger value="three" disabled>
            Disabled
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one" className="pt-3 text-small text-white/60">
          Content of tab one
        </TabsContent>
        <TabsContent value="two" className="pt-3 text-small text-white/60">
          Content of tab two
        </TabsContent>
      </Tabs>
    </Section>
  );
}

function FeedbackSection() {
  const [tags, setTags] = useState(["first", "second"]);
  return (
    <Section title="Badge · EmptyState · Loading">
      {(["soft", "outline"] as const).map((variant) => (
        <Row key={variant} label={variant}>
          {BADGE_TONES.map((tone) => (
            <Badge key={tone} tone={tone} variant={variant}>
              {tone}
            </Badge>
          ))}
          <Badge variant={variant} tone="primary" size="md">
            md
          </Badge>
          <Badge variant={variant} tone="primary" size="lg">
            lg
          </Badge>
        </Row>
      ))}
      <Row label="tags">
        {tags.map((tag) => (
          <TagBadge
            key={tag}
            removeLabel={`Remove ${tag}`}
            onRemove={() => setTags((all) => all.filter((item) => item !== tag))}
          >
            {tag}
          </TagBadge>
        ))}
        <TagBadge active>active</TagBadge>
      </Row>
      <div className="grid grid-cols-2 gap-4">
        <Card variant="flat">
          <EmptyState
            icon={<Icon icon="solar:inbox-bold" width={24} height={24} />}
            title="Empty state"
            description="Explains why nothing is here and what to do next."
            action={<Button variant="3d">Next step</Button>}
          />
        </Card>
        <Card variant="flat" className="flex flex-col gap-3 p-4">
          <EmptyState
            compact
            icon={<Icon icon="solar:inbox-bold" width={24} height={24} />}
            title="Compact empty state"
          />
          <div className="flex gap-3">
            <Skeleton className="size-14 shrink-0" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Spinner />
            <ProgressBar value={0.6} label="Determinate" className="flex-1" />
          </div>
          <ProgressBar value={null} label="Indeterminate" />
        </Card>
      </div>
    </Section>
  );
}

/** Dev-only overview of the UI kit (design kit 10). */
export function KitGalleryPage() {
  return (
    <div className="scrollbar-hover h-full overflow-y-auto">
      <div className="flex flex-col gap-10 p-(--nyr-page-padding)">
        <header>
          <h1 className="text-hero text-white text-shadow-hard">UI kit</h1>
          <p className="mt-1 font-mono text-[11px] text-white/50">
            development build only · all parts follow the accent colour
          </p>
        </header>
        <ButtonsSection />
        <IconButtonsSection />
        <SplitButtonsSection />
        <CardsSection />
        <OverlaysSection />
        <InputsSection />
        <FeedbackSection />
      </div>
    </div>
  );
}
