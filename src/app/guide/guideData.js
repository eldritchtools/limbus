export const guideData = [
    {
        id: "homepage",
        title: "Homepage",
        items: [
            {
                title: "Links Section",
                description: "List of the most relevant links across the site divided by category.",
                details: [
                    "You can set your favorite links through Site Customization. This will change this section to only show your favorite links with an optional button to show the original set. Using this may cause you to miss when new links are added."
                ],
            },
            {
                title: "Timers Section",
                description: "Timers for regular resets and the latest events and banners.",
                details: [
                    "Hovering over the current event or banner displays the rest on a tooltip.",
                    "A full view of all timers is available in the Timers and Roadmap page."
                ],
            },
            {
                title: "Community Poll",
                description: "A quick poll about current events in the game. The question changes every few days and will only change at the game's reset time.",
                details: [
                    "Clicking the arrows allows you to see previous poll results.",
                    "You can change your answer any time before the next poll starts. Once a new question starts, all answers are locked in."
                ],
            },
            {
                title: "What's New",
                description: "Displays the most notable recent additions on the site. Primarily new features or major changes.",
                details: [],
            },
            {
                title: "Latest Identities and E.G.Os",
                description: "Displays the newest identities and E.G.Os including upcoming ones announced through the game's official channels.",
                details: [
                    "Clicking on released items will bring you to their individual pages.",
                    "Includes a button to navigate to the Release History page, where you can discuss the newest or upcoming identities and E.G.Os with other members of the community."
                ],
            },
            {
                title: "Update History",
                description: "Update history of the site. Primarily consists of new features or bug fixes.",
                details: [
                    "Includes a button to navigate to a page with the full update history."
                ],
            },
            {
                title: "Showcase Section",
                description: "A showcase of Team Builds and MD Plans posted by Managers on the site.",
                details: [
                    "Each section has a short description on what it's displaying and a link to the respective search pages."
                ],
            },
        ],
    },
    {
        id: "community",
        title: "Community",
        items: [
            {
                title: "Team Builds",
                description: "Browse team builds shared by the community or create your own to share.",
                details: [
                    "Builds consist of the identity and E.G.Os for each sinner and the deployment order. All assignments are optional.",
                    "An additional details button allows optionally inputting levels, uptie/threadspin levels, and additional notes for each sinner.",
                    "Builds also have a title, description, optional images, assigned keywords (for display and searching), a YouTube video id, and tags.",
                    "For easier selection of identities and E.G.Os, a menu with search and filter options can be toggled. See the Shared Features section for more details on the advanced filtering/sorting options.",
                    "For easier searching and planning of passives, a Passive Search option is available to allow users to search for Identities based on Support Passives or E.G.O based on Passives.",
                    "You can also paste a team code from the game inside the team code text box in order to easily populate the build.",
                    "A separate popup menu is provided for a click and drag version of assigning deployment order if the user prefers it.",
                    "Keyword and sin distribution counts depending on the selected identities are automatically available below the build.",
                    "Alternate options can be included for Identities and E.G.O. Users can select them to replace those on the Build which also updates the team code and distribution details.",
                    "Display Type allows you to view builds in different formats or show stats and other details about the selected identities and E.G.Os.",
                    "An encounter tag can optionally be included in the build's tags. Builds with these tags show up in the respective Encounter pages for those tags.",
                    "Markdown and Tokens are available for the description and additional notes per sinner. See the Shared Features section for more details on this.",
                    "An optional setting to Block Discovery is provided if you wish to publish the build but hide it from standard discovery methods like the popular or new tabs."
                ],
            },
            {
                title: "MD Plans",
                description: "Browse md plans shared by the community or create your own to share.",
                details: [
                    "MD Plans consist of the different details used when going through a Mirror Dungeon run, including the difficulty, starting buffs and gifts, skill replacements, and plans for what floors, gifts, and adversities to take during the run.",
                    "When viewing an md plan, you can toggle a tracking mode that lets them 'tick off' gifts and theme packs that they have already completed. Progress is automatically saved on the local device.",
                    "You can select from 3 different team recommendation modes (List, Build, and Spec Build) or not recommend a team at all. List simply allows the user to select ids and E.G.Os. Build lets them choose builds already submitted on the site. Spec Build is the same as creating a Team Build from scratch.",
                    "MD Plans contain all the standard details like title, description, optional images, a YouTube video id, and tags.",
                    "You can input optional floor labels to name floors to whatever they want instead of displaying 'Floor 6-10'.",
                    "An optional toggle to hide floor descriptions is provided in case users want to see the whole plan in a more compressed form.",
                    "Markdown and Tokens are available for the description, additional notes per sinner, and notes per floor. See the Shared Features section for more details on this.",
                    "An optional setting to Block Discovery is provided if you wish to publish the build but hide it from standard discovery methods like the popular or new tabs."
                ],
            },
            {
                title: "Collections",
                description: "Browse collections shared by the community or create your own to share.",
                details: [
                    "Collections are lists of Builds and MD Plans, allowing users to collect multiple into a single place if they're related in some way.",
                    "MD Plans contain all the standard details like title, description, optional images, and tags.",
                    "Owners of collections can open them up for contributions from other users. If open, other users can submit other builds and md plans for the owner to review then accept or reject.",
                    "Markdown and Tokens are available for the description and additional notes per build/md plan. See the Shared Features section for more details on this."
                ],
            },
            {
                title: "Community Rankings",
                description: "View rankings of Identities and E.G.O based on community ratings and reviews.",
                details: [
                    "You can give ratings and reviews for all identities and E.G.Os in the game with each rating consisting of a 0-10 score across 5 different criteria.",
                    "All submitted ratings are collated and averaged to give the final ratings, which are then used to rank everything. Ratings that are all 0s are ignored.",
                    "The Rankings page allows you to view the current ranking with options to filter identities and E.G.Os based on number of ratings or the other usual filters. There is a toggle to switch between filtered and global rankings. You can also view rankings for specific criteria instead of the overall.",
                    "Clicking on something will show a popup where you can view other ratings and reviews or submit your own. You can also upvote others' reviews if you found them useful. This will make them show up higher in the 'Active' or 'Top' reviews.",
                    "The Reviewers tab shows you the users with the most upvoted reviews, so you can find others with useful reviews. You can also search for the reviews of any user you want."
                ],
            },
            {
                title: "Community Assets",
                description: "Upload emotes and stickers for the community to use across the site.",
                details: [
                    "You can browse or upload emotes and stickers here, and they will become available for anyone to use through tokens. See the Shared Features section for more details on tokens.",
                    "Feel free to upload commonly used emotes or memes in the community. Just make sure they're publicly available or you have permission to use them.",
                    "Uploaded emotes and stickers will be searchable through the emote/sticker menus on markdown editors."
                ],
            },
            {
                title: "Creator Directory",
                description: "Browse a directory of Project Moon content creators with searchable listings and community-sourced content tags.",
                details: [
                    "Browse creators that make Project Moon related content. Each creator has links to their platforms and tags that describe the content they make.",
                    "Creator tags are community-sourced, so if you see incorrect or outdated tags, you can submit your own classification and the tags will automatically adjust based on everyone's submissions.",
                    "If a creator is missing or has outdated information, you can submit an add/update request in the Request tab. Creators will be updated regularly.",
                    "Being listed in the directory is not an endorsement or ranking by the site. The directory does not make any judgment about a creator's popularity, reputation, or standing within the community. Any creator who makes Project Moon content is eligible to be included."
                ]
            }
        ],
    },
    {
        id: "database",
        title: "Database",
        items: [
            {
                title: "Identities",
                description: "Browse all Identities with advanced search, filters, and comparison tools.",
                details: [
                    "Search or sort through identities with all the standard filters. Clicking on an identity will bring you to its individual page.",
                    "The individual pages show the standard info on the identity (stats, skills, passives, sanity details). It also lets you choose the uptie and level of the identity to view, as well as whether to include skill and passive bonuses to the clashing and damage calculations. When choosing an uptie, an optional Compare Mode exists to let you more easily see the differences between two uptie levels.",
                    "Community ratings/reviews, kit summaries, and popular builds that use the identity are available through different tabs on the page.",
                    "On the search page, there are multiple display types you can use to view the identities. Icons Only is useful if you're looking for a specific identity to view its individual page, while Cards and Full Details are useful for viewing the different details of each identity side by side.",
                    "A compare mode button allows you to activate Basic or Advanced Compare Mode for the page. Basic compare mode lets you choose any number of identities and view their kits side by side. Advanced Compare Mode allows you to sort or filter identities based on their stats (hp/speed/resists) or details on their skills or passives. You can search through skill and passive descriptions to find identities that have specific mechanics. Note that the Icons Only display type does not work with Advanced Compare Mode."
                ],
            },
            {
                title: "E.G.Os",
                description: "Browse all E.G.Os with advanced search, filters, and comparison tools.",
                details: [
                    "Search or sort through E.G.Os with all the standard filters. Clicking on an E.G.O will bring you to its individual page.",
                    "The individual pages show the standard info on the E.G.O (sin costs/resists). It also lets you choose the threadspin of the E.G.O to view, as well as whether to include skill bonuses to the clashing and damage calculations. When choosing a threadspin, an optional Compare Mode exists to let you more easily see the differences between two threadspin levels.",
                    "Community ratings/reviews, notes, and popular builds that use the E.G.O are available through different tabs on the page.",
                    "On the search page, there are multiple display types you can use to view the E.G.Os. Icons Only is useful if you're looking for a specific E.G.O to view its individual page, while Cards and Full Details are useful for viewing the different details of each E.G.O side by side.",
                    "A compare mode button allows you to activate Basic or Advanced Compare Mode for the page. Basic compare mode lets you choose any number of E.G.Os and view their details side by side. Advanced Compare Mode allows you to sort or filter E.G.Os based on their stats (sin costs/resists) or details on their skills or passives. You can search through skill and passive descriptions to find E.G.Os that have specific mechanics. Note that the Icons Only display type does not work with Advanced Compare Mode."
                ],
            },
            {
                title: "Encounters",
                description: "View details for encounters, including related team builds and discussions.",
                details: [
                    "This page lets you view the details of many encounters in the game, including skills and passives of enemies, total number of enemies, passive buffs, and choice events.",
                    "Each encounter has its own individual comment section where users can discuss the encounter.",
                    "Non-md encounters also have a tag associated with them. Any Team Build assigned that tag will show up in the Builds tab of the enecounter. You can also find this in the Encounters tab when searching for Builds.",
                    "Reflectrial and Refraction Railway encounters support uploading clear records which show up in a leaderboard. You can upload screenshots of your clears or see how fast the community is clearing the encounter."
                ],
            },
            {
                title: "Timers and Roadmap",
                description: "Timers for content dates, seasonal roadmap, and time since releases.",
                details: [
                    "Contains timers for regular reset schedules, events, and banners.",
                    "Also contains the latest roadmap with each major item ticked if it's been released.",
                    "Also contains the number of days since the latest identities or E.G.Os of each sinner or keyword was released."
                ],
            },
            {
                title: "GMS Explorer",
                description: "Explore an interactive map and other details of the Grand Magasin Sisyphe.",
                details: [
                    "Select a route and floor, and the page will show an interactive map with markers for item, dialogue, and death locations.",
                    "A separate items tab shows a list of all the items in the Grand Magasin Sisyphe.",
                ],
            },
            {
                title: "Schema Tools",
                description: "Browse data or use tools relevant to Schemacraft.",
                details: [
                    "Browse the costs of the different identities in Schemacraft or what identities and E.G.O are inside certain packs."
                ],
            },
            {
                title: "Synergies",
                description: "Browse Synergies in the game.",
                details: [
                    "Browse all the different Synergies available in the game."
                ],
            },
            {
                title: "Release History",
                description: "View the different identities and E.G.Os by release order.",
                details: [
                    "This is the same page linked from the homepage.",
                    "Contains all the identities and E.G.Os in the game by release order.",
                    "Contains a comment section where you can discuss recently released or upcoming content."
                ],
            },
        ],
    },
    {
        id: "my-profile",
        title: "My Profile",
        items: [
            {
                title: "View My Profile",
                description: "A quick link to view your own profile.",
                details: [
                    "Redirects you to your profile page.",
                    "A user's profile page includes their publishes Team Builds, MD Plans, and Collections, as well as their Company (if set) and their Reviews. Any description and social links set in their profile will also be included here."
                ]
            },
            {
                title: "My Posts",
                description: "View your own Builds, MD Plans, and Collections.",
                details: [
                    "Published, drafts, and saved are in separate tabs."
                ]
            },
            {
                title: "Edit Profile",
                description: "Edit your own profile.",
                details: [
                    "This is where you can input your own flair and profile description. You can also change your username and profile picture.",
                    "Social links can also be added here. These will show up in your profile and all your Builds, MD Plans, and Collections."
                ]
            },
            {
                title: "Company",
                description: "Manage the Identities, E.G.O, Announcers, and Façades you own for use in your profile and filtering in tools.",
                details: [
                    "This page allows you to select all the Identities, E.G.O, Announcers, and Façades you own. Any changes are automatically saved after being idle for a while, but there is also a button to manually trigger a save.",
                    "Once set, your company is viewable in your profile. You can use this to more easily share what you have instead of taking screenshots in-game.",
                    "A wishlist feature is available to mark things you plan to get in the future.",
                    "You can also use your company to filter out builds with Identities or E.G.Os you don't own when searching in the Team Builds page.",
                    "Some of the tools on the site also allow you to use your company to quickly apply relevant settings like blacklisting.",
                    "Advanced filtering/sorting options are available here. See the Shared Features section for more details on them."
                ]
            },
            {
                title: "Site Customization",
                description: "Customize parts of the site to your own liking.",
                details: [
                    "Some parts of the site may have multiple options for how they work. You can choose what settings you want here.",
                    "There are also options to customize the appearance of the site.",
                    "More options will be added in the future when new ideas come to mind."
                ]
            }
        ]
    },
    {
        id: "mirror-dungeon",
        title: "Mirror Dungeon",
        items: [
            {
                title: "Achievements Tracker",
                description: "Track Mirror Dungeon achievement progress and view details and tips for each achievement.",
                details: [
                    "Track achievement progress by ticking achievementes that are done. It'll also automatically compute your achievement level and the rewards you're gotten.",
                    "All achievements are expandable and will show additional details or tips, as well as information on whether they're achievable on normal or hard.",
                    "All progress is automatically saved after a few seconds of inactivity."
                ]
            },
            {
                title: "Gifts",
                description: "Browse E.G.O gifts available in Mirror Dungeons",
                details: [
                    "View all the E.G.O gifts with multiple search and filter options. Clicking on a gift will show its full details including optional enhance levels.",
                    "A tracking mode is available in case you want to use the page to track your E.G.O Gift Compendium progress.",
                    "All gifts are tagged with 'Gift Tags' depending on their properties like Enhanceable, Event Reward, Fusion Only, and so on.",
                    "All gifts are assigned 'Triggers' and 'Effects' pertaining to their conditions and outcomes and can be filtered based on them."
                ]
            },
            {
                title: "Fusion Recipes",
                description: "Browse E.G.O gift fusion recipes available in Mirror Dungeons",
                details: [
                    "View all the E.G.O gift fusion recipes with multiple search and filter options.",
                    "Shows whether the fusion recipes is available on normal or hard only and which theme packs are required to get it."
                ]
            },
            {
                title: "Theme Packs",
                description: "Browse theme packs available in Mirror Dungeons",
                details: [
                    "View all the theme packs with multiple search and filter options.",
                    "Opening the details of a theme pack will show its exclusive E.G.O gifts and a link to its encounter page showing all possible bosses. Some theme packs may not have their encounter page yet."
                ]
            },
            {
                title: "Choice Events",
                description: "Browse choice events available in Mirror Dungeons",
                details: [
                    "View all the choice events with multiple search and filter options.",
                    "The search box allows you to input the name of the event, the text in any option in the event, or the names of any gift rewarded by the event. All of them will bring up the matching events.",
                    "Clicking on an event will show its details."
                ]
            },
            {
                title: "Universal Gifts/Gift Combos",
                description: "List of E.G.O Gifts and Gift Combos that are useful for most team compositions in Mirror Dungeons.",
                details: [
                    "Contains a list of all E.G.O Gifts or Gift Combos (at least two gifts used together) that can benefit most teams in Mirror Dungeons. Generally useful for Infinity/Extreme runs.",
                    "If you need a guide for what gifts to aim for, try using one of the many MD Plans other users have posted as this page is closer to a comprehensive informational page rather than an instructional guide.",
                    "Gifts per category are roughly sorted by how useful they are, but due to the large variety of gifts and teams, the actual priority will always depend on whichever team is used.",
                    "A tracking mode is available in case it might be useful."
                ]
            },
        ]
    },
    {
        id: "tools",
        title: "Tools",
        items: [
            {
                title: "Daily Randomized Team",
                description: "Get a randomized team everyday for Mirror Dungeon and other content.",
                details: [
                    "A new team is randomized everyday at reset time (6AM KST).",
                    "Only randomizes identities.",
                    "A team code is provided for easy copying into the game. This will automatically assign all base E.G.Os.",
                    "The rules on how the randomization is done can be found on the page itself.",
                    "A comment section is provided in case people want to talk about the randomized teams."
                ]
            },
            {
                title: "Dispense and Training Calculator",
                description: "Calculate Dispenser and upgrade costs for Identities and E.G.Os.",
                details: [
                    "This tool lets you select identities and E.G.Os and set their start and end levels and uptie/threadspin ranks, then calculates the total costs and how many runs of luxcavations and mirror dungeons you need to run to afford them.",
                    "Advanced filter/sorting options are available for easier finding of identities and E.G.Os. See the related section in Shared Features for more details.",
                    "A Luxcavation cheatsheet showing the schedule and links to the encounter pages is also provided at the bottom of the page."
                ]
            },
            {
                title: "Team Solver",
                description: "Find teams that satisfy keyword or status requirements and other custom constraints.",
                details: [
                    "The Team Solver finds teams that satisfy custom constraints that you can set like keyword, status, or faction requirements. For example, if you want to find a 5 Burn and 5 Bleed team, you can set those constraints and let the solver find teams for you.",
                    "You can also fix certain identities, disable sinners, set white/black listed identities, and create placeholder identities (for those that do not exist yet). The blacklist can be easily populated if you have your Company set.",
                    "The solver will find multiple valid solutions (if they exist), and will include buttons to copy the team code or create a build out of the team.",
                    "A search mode setting is also provided letting you choose between a solver that prioritizes speed or variety of solutions."
                ]
            },
            {
                title: "Team Randomizer",
                description: "Generate a randomized team with customizable constraints and export it to a Team Build.",
                details: [
                    "Lets you randomize a team which you can then copy through the team code or create a build with.",
                    "Has settings that let you choose what exactly to randomize (identities, E.G.Os) and whether you allow E.G.O slots to be empty.",
                    "Also lets you fix identities or E.G.Os or white/black list them. The blacklist can be easily populated if you have your Company set.",
                    "Provides the same display type feature as Team Builds allowing you to view the build in different formats or show stats and other details about the randomized identities and E.G.Os."
                ]
            },
            {
                title: "Floor Planner",
                description: "Plan Mirror Dungeon floor routes by selecting theme packs and viewing available exclusive gifts.",
                details: [
                    "A quick utility tool to help with planning out a mirror dungeon floor route. Useful if you just want a quick overview of your current run and what theme packs you can still get.",
                    "Selecting a pack shows all exclusive gifts in that pack and a link to its boss encounter (if already available).",
                    "You can toggle the Exclusive Gifts Helper feature to show a list of theme pack exclusive gifts at the bottom of the page. Selecting the gifts you want to aim for will show all the theme packs that are recommended for you to take to get them. The theme packs are sorted by the number of selected exclusive gifts they can offer you.",
                    "If you like a floor plan, you can also export it to an MD Plan to save or share it."
                ]
            },
            {
                title: "Extraction Simulator",
                description: "Simulate extractions on banners or calculate your pulling odds.",
                details: [
                    "Select a current or future banner and simulate extractions on it. You can also create your own banner by selecting identities and E.G.Os to put on it.",
                    "A list of extractable E.G.Os is also available for you to see what you can extract from the banner. These E.G.Os can be ticked off if you already own them by manually clicking them or using your Company data.",
                    "There is also a probabilities calculator at the bottom of the page that shows you your likelihood of getting the banner drops.  You can select between calculating the probability of getting everything or only one type of thing. It assumes that E.G.Os are still pullable so 000 rates should be slightly higher if you already have all E.G.Os."
                ]
            },
            {
                title: "Team Draft",
                description: "Generate a team through a randomized drafting system.",
                details: [
                    "In Team Draft, you'll be given up to 12 rounds of choices with each choice being a set of one identity and one or more E.G.Os. Each round adds to more parts to your team until it's completed, then you can use it in the game however you want.",
                    "Before starting, you can change a number of settings for how drafting works. Each setting has more details on hover that you can check in the settings menu.",
                    "You can use the white/black list to limit the identities and E.G.O that can appear. The blacklist can be easily populated if you have your Company set."
                ]
            },
            {
                title: "Lunacy Calculator",
                description: "Calculate your projected Lunacy based on unclaimed rewards and recurring sources of income.",
                details: [
                    "A tool that lets you compute how much Lunacy you will have by a certain date given recurring sources of income and rewards across the game that you may have not claimed yet.",
                    "One-time rewards include sources from story progression, luxcavation clears, reflectrials, ongoing events, and the paid battle pass. Recurring rewards are the weekly MD Lunacy, maintenance Lunacy, and rewards from Identity Upties. The tool also allows you to set the number of daily refreshes you'd be doing."
                ]
            }
        ],
    },
    {
        id: "minigames",
        title: "Minigames",
        items: [
            {
                title: "Artwork Guesser",
                description: "Guess identities from small snippets of their artwork.",
                details: [
                    "Artwork Guesser is a minigame that shows you cropped sections of identities' full art then asks you to guess which identity it is.",
                    "There's a standard and a daily mode for the guesser. Standard mode lets you play the game normally, allowing you to choose settings like number of rounds and difficulty, while daily mode gives a single problem for everyone and resets every day.",
                    "Higher difficulties make the cropped section smaller and prioritizes sections further from the center of the art. The highest difficulty applies transformations on the image. Try it out to see for yourself.",
                    "The settings also allow you to choose whether preuptie and/or uptie arts are included in the selection.",
                    "There's also multiplayer support where you can compete with other players on who makes the most correct guesses. A chat room is provided when creating a multiplayer room. Refer to Chat Widget under Shared Features for more details."
                ]
            },
            {
                title: "Voiceline Guesser",
                description: "Guess E.G.O from small snippets of their voicelines.",
                details: [
                    "Voiceline Guesser is a minigame that shows you clipped sections of E.G.O voicelines then asks you to guess which E.G.O it is.",
                    "There's a standard and a daily mode for the guesser. Standard mode lets you play the game normally, allowing you to choose settings like number of rounds and difficulty, while daily mode gives a single problem for everyone and resets every day.",
                    "Higher difficulties make the clipped section shorter and makes them start at random points in the clip. The highest difficulty applies transformations on the clip. Try it out to see for yourself.",
                    "There's also multiplayer support where you can compete with other players on who makes the most correct guesses. A chat room is provided when creating a multiplayer room. Refer to Chat Widget under Shared Features for more details."
                ]
            },
            {
                title: "Shadow Guesser",
                description: "Guess things from their silhouettes and optionally some additional information.",
                details: [
                    "Shadow Guesser is a minigame that shows you a silhouette of an object from the game then asks you to guess what it is.",
                    "Multiple categories of items can be toggled on and off to choose what problem can be generated.",
                    "Additional information about the items can also be shown as additional hints. The setting for this is chosen in the game settings before starting the game."
                ]
            },
            {
                title: "Clash Arena",
                description: "A multiplayer mini-game where you compete with other players on who clashes the highest against random scenarios. Based on Limbus Company's clashing system.",
                details: [
                    "Clash Arena is a minigame where players draft teams to compete with each other on who can win the most rounds of clashing against randomly generated scenarios.",
                    "Players draft identities one at a time until they form a team. Identities chosen by a player cannot be chosen by another player. Players are given points on each round and choosing identities costs points depending on their clashing values. Save points by choosing weaker identities so you can pick stronger ones later on.",
                    "E.G.O can optionally be included in the draft. If included, they will be drafted after all identities have been drafted. Players get half the usual points per round to draft a single E.G.O. E.G.O have a single use throughout the entire game. Awakenings and Corrosions share the same single use.",
                    "After drafting, players are faced with multiple rounds of randomly generated scenarios where they choose a skill from their team to use. The player whose skill clashes the highest gets a point. The player with the most points at the end wins.",
                    "A standard game has a maximum of 8 players, but the Battle Royale mode exists for those who want to play with significantly more players. Battle Royale has a number of adjustments to accommodate the increased number of players."
                ]
            },
            {
                title: "Community Trivia Quiz",
                description: "Answer trivia questions submitted by the community.",
                details: [
                    "Community Trivia Quiz is a minigame that shows you a trivia questions submitted by the community.",
                    "Submitted questions are periodically reviewed for accuracy.",
                    "You can select between Curated and Community datasets. Curated questions are only those that have been accepted during review, while Community questions also includes questions that have not yet been reviewed. Rejected questions are excluded from both datasets.",
                    "Anyone logged into an account can submit questions through the submit tab on the page. While playing, the contributor's username is shown to give credit for the question."
                ]
            },
            {
                title: "LC Idle Management Sim",
                description: "Manage your own Limbus Company Facility in an idle management simulator game.",
                details: [
                    "Idle management simulator game inspired by Lobotomy Corp and Limbus Company.",
                    "Players hire agents, assign them schedules working on research subjects like abnormalities and distortions, equip them with gear, assign them stats, and send them on expeditions.",
                    "More details can be found on the page itself as there would be too many things to mention for this section."
                ]
            }
        ]
    },
    {
        id: "site-contact",
        title: "Others / Site / Contact",
        items: [
            {
                title: "About",
                description: "Standard about page",
                details: [
                    "Contains a short description, FAQ, and links."
                ]
            },
            {
                title: "Acknowledgements",
                description: "A page that details information on contributing to Limbus Company Tools.",
                details: []
            },
            {
                title: "Feedback / Contact",
                description: "Found a bug or have a suggestion? You can submit them here.",
                details: [
                    "You can also join the Discord server if you'd like to submit them there instead."
                ]
            },
            {
                title: "Manager's Guide",
                description: "(This page) A listing of all site pages and features.",
                details: []
            },
            {
                title: "Archive",
                description: "An archive of old pages for past events.",
                details: []
            },
            {
                title: "Update History",
                description: "Update history of the site, linked from the homepage.",
                details: []
            },
            {
                title: "Privacy Policy",
                description: "Standard privacy policy page",
                details: []
            },
            {
                title: "Terms of Service",
                description: "Standard terms of service page.",
                details: []
            }
        ],
    },
    {
        id: "shared-features",
        title: "Shared Features",
        items: [
            {
                title: "Search",
                description: "Search pages, identities, E.G.O, etc, or use certain actions.",
                details: [
                    "On the header of the site, beside the title, there's a search button that triggers the site-wide search function",
                    "Users can search for things across and site and be sent directly to the corresponding page.",
                    "A number of actions are provided to trigger alternate actions. They are triggered by typing 'action: query'. More details can be found when hovering over the search button."
                ]
            },
            {
                title: "Post Actions",
                description: "All posts (builds, md plans, collections) that users create have all the standard actions.",
                details: [
                    "You can like posts to give it a higher popularity score so it shows up higher in popularity and search results.",
                    "You can comment on posts if you want to discuss them or ask questions to the owner. Comments also contribute a bit to popularity score.",
                    "You can save posts if you want to go back to them later. Saved posts appear in your 'My Posts' page under the saved tab.",
                    "All posts can be saved as drafts before publishing. Drafts are still viewable if you share the link, but will not appear on searches or in your profile. They also can't be commented on.",
                    "All posts have an optional 'Block Discovery' feature which lets you prevent them from appearing on the popular/new/random tabs. They will still be searchable."
                ]
            },
            {
                title: "Markdown and Tokens",
                description: "Most text input on the site support Markdown styling and using tokens to reference various things.",
                details: [
                    "Markdown styling is very similar to what Discord uses for formatting messages since Discord uses a simplified version of it. Clicking on the buttons on the toolbar above the text editor will input the different symbols used in Markdown. There is also a help button at the end of the toolbar to open the general Markdown guide. The emotes and stickers buttons refer to the ones uploaded by the community through the Community Assets feature.",
                    "Tokens are used to reference or link things like identities, E.G.Os, statuses, E.G.O gifts, and so on. All the text inputs that support them have an autocomplete feature built in that you can open by typing an opening curly brace '{'. The bigger text inputs also have a button that opens the Tokens Guide which can give you more information about each token type.",
                ]
            },
            {
                title: "Advanced Filtering/Sorting Options",
                description: "Flexible filtering and sorting parameters for identity and E.G.O selection menus",
                details: [
                    "Many of the menus where you can select identities and E.G.Os have an advanced options section that lets you add additional sorting or filtering conditions to the items displayed.",
                    "Clicking on 'Add Advanced Option' will create a new advanced option item which lets you select what type of advanced option it is. Any incomplete advanced options will not be considered in the displayed items.",
                    "The strict filtering option provided in other pages is also available here."
                ]
            },
            {
                title: "Alternate Names",
                description: "Alternate names to search identities and E.G.Os with",
                details: [
                    "Most identities and E.G.Os are assigned alternate names to make it easier to search for them anywhere a search box is available on the site.",
                    "Try typing 'bl' for the Blade Lineage identities or 'kodya' for knight of despair Rodion for example.",
                    "E.G.Os can also be found by searching their abnormality names.",
                    "The feedback page is always open for adding more alternate names."
                ]
            },
            {
                title: "Following Users and Comment Sections",
                description: "Follow users or comment threads for additional notifications",
                details: [
                    "You can follow other users to get notifications whenever they publish a new build, md plan, or collection. You can follow them by clicking on the bell beside their username on one of their posts or on their profile page.",
                    "You can follow comment threads to get notifications whenever someone leaves a comment. You can follow them by clicking on the bell beside the header of the corresponding comment section."
                ]
            },
            {
                title: "Chat Widget",
                description: "Chat with other users currently active on the site",
                details: [
                    "A chat widget is available at the bottom right of every page. Users can join Global Chat, or join chat rooms available with certain real-time features of the site.",
                    "All chat rooms allow the user to input a custom display name and do not require a login. They are also optional and not automatically joined unless the user chooses the turn on the setting to automatically join them.",
                    "Markdown and Tokens are available in chat."
                ]
            }
        ],
    }
];
