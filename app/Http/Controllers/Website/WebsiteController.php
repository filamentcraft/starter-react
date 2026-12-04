<?php

namespace App\Http\Controllers\Website;

use App\Actions\Website\ChangeWebsiteLook;
use App\Actions\Website\CreateWebsite;
use App\Http\Controllers\Controller;
use App\Http\Requests\Website\CreateWebsiteRequest;
use App\Http\Requests\Website\UpdateWebsiteLookRequest;
use App\Http\Requests\Website\UpdateWebsiteStatusRequest;
use App\Models\Team;
use App\Website\WebsiteLook;
use App\Website\WebsiteOverview;
use FilamentCraft\Models\Site;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class WebsiteController extends Controller
{
    /**
     * Show the team's website and its pages.
     */
    public function show(Team $currentTeam, WebsiteOverview $overview): Response
    {
        Gate::authorize('manageWebsite', $currentTeam);

        $site = $currentTeam->website();

        return Inertia::render('website/show', [
            'website' => $site ? $overview->for($currentTeam, $site) : null,
            'looks' => $overview->looks(),
            'defaultLook' => WebsiteLook::default()->value,
        ]);
    }

    /**
     * Create the team's website from one of the kit's looks.
     */
    public function store(CreateWebsiteRequest $request, Team $currentTeam, CreateWebsite $createWebsite): RedirectResponse
    {
        Gate::authorize('manageWebsite', $currentTeam);

        $createWebsite->handle($currentTeam, $request->enum('look', WebsiteLook::class));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Website created.')]);

        return to_route('website.show');
    }

    /**
     * Put the team's website online or take it offline.
     */
    public function updateStatus(UpdateWebsiteStatusRequest $request, Team $currentTeam): RedirectResponse
    {
        $site = $this->site($currentTeam);

        if ($request->boolean('live')) {
            $site->markLive();

            Inertia::flash('toast', ['type' => 'success', 'message' => __('Website is live.')]);
        } else {
            $site->archive();

            Inertia::flash('toast', ['type' => 'success', 'message' => __('Website is offline.')]);
        }

        return to_route('website.show');
    }

    /**
     * Switch the website to another look, keeping its pages.
     */
    public function updateLook(UpdateWebsiteLookRequest $request, Team $currentTeam, ChangeWebsiteLook $changeLook): RedirectResponse
    {
        $look = $request->enum('look', WebsiteLook::class);

        $changeLook->handle($this->site($currentTeam), $look);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Your website now uses the :look look.', ['look' => $look->label()])]);

        return to_route('website.show');
    }

    /**
     * Undo the latest look change.
     */
    public function undoLook(Team $currentTeam, ChangeWebsiteLook $changeLook): RedirectResponse
    {
        if ($changeLook->undo($this->site($currentTeam))) {
            Inertia::flash('toast', ['type' => 'success', 'message' => __('Look change undone.')]);
        }

        return to_route('website.show');
    }

    /**
     * The team's website, after checking the user may manage it.
     */
    private function site(Team $team): Site
    {
        Gate::authorize('manageWebsite', $team);

        return $team->website() ?? abort(404);
    }
}
