import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import {
    Check,
    CircleAlert,
    Eye,
    ExternalLink,
    Globe,
    House,
    Inbox,
    Palette,
    PanelsTopLeft,
    PencilRuler,
    Undo2,
} from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { inbox, look, show, status, store } from '@/routes/website';
import { undo } from '@/routes/website/look';
import type { Website, WebsiteLook } from '@/types';

type Props = {
    website: Website | null;
    looks: WebsiteLook[];
    defaultLook: string;
};

export default function WebsiteShow({ website, looks, defaultLook }: Props) {
    return (
        <>
            <Head title="Website" />

            <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 p-4 md:p-6">
                {website ? (
                    <WebsiteOverview website={website} looks={looks} />
                ) : (
                    <CreateWebsite looks={looks} defaultLook={defaultLook} />
                )}
            </div>
        </>
    );
}

function LookPreview({ option }: { option: WebsiteLook }) {
    if (option.screenshot) {
        return (
            <img
                src={option.screenshot}
                alt={`Preview of the ${option.label} look`}
                width={800}
                height={500}
                loading="lazy"
                className="aspect-[16/10] w-full rounded-lg border object-cover object-top"
            />
        );
    }

    return (
        <div
            className="flex aspect-[16/10] w-full items-end rounded-lg border p-4"
            style={{
                background: option.colors.background,
                color: option.colors.ink,
            }}
        >
            <span
                className="rounded-md px-3 py-1.5 text-xs font-medium"
                style={{
                    background: option.colors.primary,
                    color: option.colors.onPrimary,
                }}
            >
                {option.label}
            </span>
        </div>
    );
}

function LookMeta({ option }: { option: WebsiteLook }) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="flex -space-x-1" aria-hidden="true">
                {[
                    option.colors.background,
                    option.colors.primary,
                    option.colors.accent,
                    option.colors.ink,
                ].map((color) => (
                    <span
                        key={color}
                        className="size-4 rounded-full border border-background ring-1 ring-border"
                        style={{ background: color }}
                    />
                ))}
            </span>
            <span className="truncate text-xs text-muted-foreground">
                {option.headingFont} · {option.bodyFont}
            </span>
        </div>
    );
}

function CreateWebsite({
    looks,
    defaultLook,
}: {
    looks: WebsiteLook[];
    defaultLook: string;
}) {
    const { currentTeam } = usePage().props;
    const [selected, setSelected] = useState(defaultLook);

    return (
        <section className="flex flex-col gap-6">
            <Heading
                title="Create your website"
                description={`Pick a look for ${currentTeam?.name ?? 'your team'}. You get a Home, Services, About and Contact page, ready to edit. Colors, fonts and every word can change later.`}
            />

            <Form
                {...store.form(currentTeam?.slug ?? '')}
                className="flex flex-col gap-6"
            >
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="look" value={selected} />

                        <div
                            role="radiogroup"
                            aria-label="Website look"
                            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
                        >
                            {looks.map((option) => {
                                const isSelected = selected === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() =>
                                            setSelected(option.value)
                                        }
                                        className={cn(
                                            'flex cursor-pointer flex-col gap-3 rounded-xl border p-3 text-left transition-colors',
                                            'hover:bg-accent/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                            isSelected &&
                                                'border-primary bg-accent/40 ring-1 ring-primary',
                                        )}
                                    >
                                        <LookPreview option={option} />
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="font-medium">
                                                {option.label}
                                            </span>
                                            {isSelected ? (
                                                <Check className="size-4 text-primary" />
                                            ) : null}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {option.description}
                                        </span>
                                        <LookMeta option={option} />
                                    </button>
                                );
                            })}
                        </div>

                        <InputError message={errors.look} />

                        <div>
                            <Button disabled={processing || selected === ''}>
                                {processing ? <Spinner /> : <Globe />}
                                Create website
                            </Button>
                        </div>
                    </>
                )}
            </Form>
        </section>
    );
}

function WebsiteOverview({
    website,
    looks,
}: {
    website: Website;
    looks: WebsiteLook[];
}) {
    const { currentTeam } = usePage().props;
    const team = currentTeam?.slug ?? '';
    const [updating, setUpdating] = useState(false);

    const setLive = (live: boolean) => {
        router.visit(status(team), {
            data: { live },
            preserveScroll: true,
            onStart: () => setUpdating(true),
            onFinish: () => setUpdating(false),
        });
    };

    return (
        <>
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <h1 className="text-xl font-semibold tracking-tight">
                            {website.name}
                        </h1>
                        <Badge
                            variant={website.isLive ? 'default' : 'secondary'}
                            className="gap-1.5"
                        >
                            <span
                                className={cn(
                                    'size-1.5 rounded-full',
                                    website.isLive
                                        ? 'bg-emerald-400'
                                        : 'bg-muted-foreground',
                                )}
                                aria-hidden="true"
                            />
                            {website.statusLabel}
                        </Badge>
                    </div>
                    {website.isLive ? (
                        <a
                            href={website.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex max-w-full items-center gap-1 text-sm break-all text-muted-foreground underline-offset-4 hover:underline"
                        >
                            {website.url}
                            <ExternalLink className="size-3.5 shrink-0" />
                        </a>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Visitors can't see this website until you put it
                            online.
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="outline"
                        disabled={updating}
                        onClick={() => setLive(!website.isLive)}
                    >
                        {updating ? <Spinner /> : null}
                        {website.isLive ? 'Take offline' : 'Put online'}
                    </Button>
                    {website.editUrl ? (
                        <Button asChild>
                            <a href={website.editUrl}>
                                <PencilRuler />
                                Open editor
                            </a>
                        </Button>
                    ) : null}
                </div>
            </header>

            {website.pendingChanges > 0 ? (
                <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100"
                >
                    <CircleAlert className="mt-0.5 size-4 shrink-0" />
                    <p>
                        {website.pendingChanges === 1
                            ? 'One page has saved changes that visitors don’t see yet.'
                            : `${website.pendingChanges} pages have saved changes that visitors don’t see yet.`}{' '}
                        Open the page in the editor and click{' '}
                        <strong>Publish</strong>.
                    </p>
                </div>
            ) : null}

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
                <section className="flex flex-col gap-3">
                    <Heading
                        variant="small"
                        title="Pages"
                        description="Add, rename or delete pages from the page menu in the editor."
                    />

                    <ul className="divide-y rounded-xl border">
                        {website.pages.map((page) => (
                            <li
                                key={page.id}
                                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex min-w-0 flex-col gap-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {page.isHomepage ? (
                                            <House
                                                className="size-4 text-muted-foreground"
                                                aria-label="Homepage"
                                            />
                                        ) : null}
                                        <span className="truncate font-medium">
                                            {page.name}
                                        </span>
                                        {page.isPublished ? null : (
                                            <Badge variant="outline">
                                                Draft
                                            </Badge>
                                        )}
                                        {page.hasUnpublishedChanges ? (
                                            <Badge
                                                variant="outline"
                                                className="border-amber-300 text-amber-800 dark:border-amber-400/40 dark:text-amber-200"
                                            >
                                                Unpublished changes
                                            </Badge>
                                        ) : null}
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {page.path}
                                        {page.updatedAt
                                            ? ` · edited ${page.updatedAt}`
                                            : ''}
                                    </span>
                                </div>

                                <div className="flex shrink-0 gap-2">
                                    {page.url ? (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            asChild
                                        >
                                            <a
                                                href={page.url}
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-label={`View ${page.name}`}
                                            >
                                                <ExternalLink />
                                                View
                                            </a>
                                        </Button>
                                    ) : null}
                                    <Button variant="outline" size="sm" asChild>
                                        <a
                                            href={page.editUrl}
                                            aria-label={`Edit ${page.name}`}
                                        >
                                            <PencilRuler />
                                            Edit
                                        </a>
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                <aside className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 rounded-xl border p-4">
                        <div className="flex items-center gap-2">
                            <Inbox className="size-4 text-muted-foreground" />
                            <h2 className="font-medium">Inbox</h2>
                            {website.unreadSubmissions > 0 ? (
                                <Badge>{website.unreadSubmissions} new</Badge>
                            ) : null}
                        </div>

                        {website.latestSubmissions.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Messages from your contact form show up here.
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {website.latestSubmissions.map((submission) => (
                                    <li
                                        key={submission.id}
                                        className="flex flex-col gap-0.5 text-sm"
                                    >
                                        <span className="flex items-center gap-2">
                                            {submission.isRead ? null : (
                                                <span
                                                    className="size-1.5 shrink-0 rounded-full bg-primary"
                                                    aria-label="Unread"
                                                />
                                            )}
                                            <span className="truncate font-medium">
                                                {submission.sender ||
                                                    submission.typeLabel}
                                            </span>
                                            <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                                                {submission.receivedAt}
                                            </span>
                                        </span>
                                        {submission.excerpt ? (
                                            <span className="line-clamp-2 text-muted-foreground">
                                                {submission.excerpt}
                                            </span>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={inbox(team)}>Open inbox</Link>
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 rounded-xl border p-4">
                        <div className="flex items-center gap-2">
                            <PanelsTopLeft className="size-4 text-muted-foreground" />
                            <h2 className="font-medium">Shared areas</h2>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Shown on every page: navigation, logo and footer
                            links.
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {website.regions.map((region) =>
                                region.editUrl ? (
                                    <Button
                                        key={region.name}
                                        variant="outline"
                                        size="sm"
                                        asChild
                                    >
                                        <a href={region.editUrl}>
                                            {region.name}
                                        </a>
                                    </Button>
                                ) : null,
                            )}
                        </div>
                    </div>
                </aside>
            </div>

            <LookPicker website={website} looks={looks} team={team} />
        </>
    );
}

function LookPicker({
    website,
    looks,
    team,
}: {
    website: Website;
    looks: WebsiteLook[];
    team: string;
}) {
    const [pending, setPending] = useState<string | null>(null);

    const apply = (value: string) => {
        router.visit(look(team), {
            data: { look: value },
            preserveScroll: true,
            onStart: () => setPending(value),
            onFinish: () => setPending(null),
        });
    };

    const undoChange = () => {
        router.visit(undo(team), {
            preserveScroll: true,
            onStart: () => setPending('undo'),
            onFinish: () => setPending(null),
        });
    };

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <Heading
                    variant="small"
                    title="Look"
                    description="Colors, fonts and button shapes. Switching keeps your pages and words."
                />
                <div className="flex flex-wrap gap-2">
                    {website.canUndoLook ? (
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={pending !== null}
                            onClick={undoChange}
                        >
                            {pending === 'undo' ? <Spinner /> : <Undo2 />}
                            {website.undoLookLabel
                                ? `Undo switch to ${website.undoLookLabel}`
                                : 'Undo last change'}
                        </Button>
                    ) : null}
                    {website.themesUrl ? (
                        <Button variant="ghost" size="sm" asChild>
                            <a href={website.themesUrl}>
                                <Palette />
                                Browse themes in the editor
                            </a>
                        </Button>
                    ) : null}
                </div>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {looks.map((option) => {
                    const isCurrent = website.look === option.value;
                    const previewUrl =
                        website.lookPreviewUrls[option.value] ?? null;

                    return (
                        <li
                            key={option.value}
                            className={cn(
                                'flex flex-col gap-3 rounded-xl border p-3',
                                isCurrent &&
                                    'border-primary ring-1 ring-primary',
                            )}
                        >
                            <LookPreview option={option} />
                            <div className="flex items-center justify-between gap-2">
                                <span className="font-medium">
                                    {option.label}
                                </span>
                                {isCurrent ? (
                                    <Badge variant="secondary">
                                        <Check />
                                        Current
                                    </Badge>
                                ) : null}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                {option.description}
                            </p>
                            <LookMeta option={option} />
                            <div className="mt-auto flex flex-col gap-1">
                                {isCurrent ? null : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={pending !== null}
                                        onClick={() => apply(option.value)}
                                    >
                                        {pending === option.value ? (
                                            <Spinner />
                                        ) : null}
                                        Use this look
                                    </Button>
                                )}
                                {previewUrl ? (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-muted-foreground"
                                        asChild
                                    >
                                        <a
                                            href={previewUrl}
                                            aria-label={`Preview with its pages: ${option.label}`}
                                        >
                                            <Eye />
                                            Preview with its pages
                                        </a>
                                    </Button>
                                ) : null}
                            </div>
                        </li>
                    );
                })}
            </ul>

            <p className="text-sm text-muted-foreground">
                <strong className="font-medium text-foreground">
                    Use this look
                </strong>{' '}
                restyles the pages you have and keeps every word.{' '}
                <strong className="font-medium text-foreground">
                    Preview with its pages
                </strong>{' '}
                opens the editor on the full theme, sample pages included, and
                changes nothing until you apply it there.
            </p>

            {website.look === null ? (
                <p className="text-sm text-muted-foreground">
                    Your website has its own customized look. Picking one here
                    replaces those colors and fonts, and you can undo it.
                </p>
            ) : null}
        </section>
    );
}

WebsiteShow.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Website',
            href: props.currentTeam ? show(props.currentTeam.slug) : '/',
        },
    ],
});
