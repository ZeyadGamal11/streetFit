using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using StreetFit.Models;

namespace StreetFit.Data
{
    public static class DataSeeder
    {
        public static async Task SeedAdminUserAsync(IServiceProvider serviceProvider)
        {
            var roleManager = serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var configuration = serviceProvider.GetRequiredService<IConfiguration>();
            var context = serviceProvider.GetRequiredService<ApplicationDbContext>();

            var adminEmail = configuration["AdminSettings:Email"] ?? "admin@streetfit.com";
            var adminPassword = configuration["AdminSettings:Password"] ?? "Admin@123";

            if (!await roleManager.RoleExistsAsync("Admin")) await roleManager.CreateAsync(new IdentityRole("Admin"));
            if (!await roleManager.RoleExistsAsync("Trainer")) await roleManager.CreateAsync(new IdentityRole("Trainer"));
            if (!await roleManager.RoleExistsAsync("Gym")) await roleManager.CreateAsync(new IdentityRole("Gym"));
            if (!await roleManager.RoleExistsAsync("User")) await roleManager.CreateAsync(new IdentityRole("User"));

            var adminUser = await userManager.FindByEmailAsync(adminEmail);
            if (adminUser == null)
            {
                adminUser = new ApplicationUser { UserName = adminEmail, Email = adminEmail, FullName = "System Admin", UserType = "Admin", EmailConfirmed = true };
                var result = await userManager.CreateAsync(adminUser, adminPassword);
                if (result.Succeeded) await userManager.AddToRoleAsync(adminUser, "Admin");
            }
            
            await SeedRealDataAsync(serviceProvider);
        }

        private static async Task SeedRealDataAsync(IServiceProvider serviceProvider)
        {
            var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var context = serviceProvider.GetRequiredService<ApplicationDbContext>();

            // 0. Cleanup specific accounts requested by user
            var namesToDelete = new[] { "Khaled Fathy", "Omar Tawfik" };
            var usersToDelete = await context.Users.Where(u => namesToDelete.Contains(u.FullName)).ToListAsync();
            foreach (var u in usersToDelete)
            {
                var trainerProfile = await context.Trainers.FirstOrDefaultAsync(tp => tp.UserId == u.Id);
                if (trainerProfile != null) context.Trainers.Remove(trainerProfile);
                await userManager.DeleteAsync(u);
            }
            await context.SaveChangesAsync();

            // 1. Seed Gyms & Owners
            var gymsData = new[]
            {
                // Cairo Scope
                new { Name = "Cairo", Loc = "New Cairo, Egypt", Bio = "Elite urban training center.", Img = "/images/gyms/cairo_gym.png" },
                new { Name = "The Process Calisthenics", Loc = "Maadi, Cairo", Bio = "Developing the calisthenics community.", Img = "/images/gyms/the_process.jpg" },
                new { Name = "Vigour Taw", Loc = "Maadi, Cairo", Bio = "High-energy street workout park.", Img = "/images/gyms/vigour.jpg" },
                new { Name = "Calisthenics Club - Platinum Club", Loc = "New Cairo", Bio = "Premium athletic facility.", Img = "/images/gyms/platinum_club.jpg" },
                new { Name = "Iflag Bars", Loc = "Nasr City, Cairo", Bio = "Focusing on flags and static mastery.", Img = "/images/gyms/iflag_bars.jpg" },
                new { Name = "Rage Calisthenics", Loc = "Sheikh Zayed, Cairo", Bio = "Where champions are forged.", Img = "/images/gyms/rage.jpg" },
                new { Name = "Calisthenics Studio by Nayera", Loc = "Dokki, Giza", Bio = "Specialized movement studio.", Img = "/images/gyms/nayera_studio.jpg" },
                new { Name = "Dead Pull Maadi", Loc = "Maadi, Cairo", Bio = "Raw street workout culture.", Img = "/images/gyms/dead_pull.jpg" },
                new { Name = "XFit Calisthenics", Loc = "Cairo, Egypt", Bio = "Hybrid training and bodyweight power.", Img = "/images/gyms/xfit.jpg" },
                new { Name = "Town Gym", Loc = "Cairo, Egypt", Bio = "Urban training facility.", Img = "/images/gyms/town_gym.jpg" },
                new { Name = "Golden Gym", Loc = "Cairo, Egypt", Bio = "Premium bodybuilding and calisthenics.", Img = "/images/gyms/golden_gym.jpg" },
                
                // Giza Scope
                new { Name = "Giza", Loc = "Giza, Egypt", Bio = "Core Giza training grounds.", Img = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=1000" },
                new { Name = "Cali gym", Loc = "Dokki, Giza", Bio = "Modern calisthenics facility.", Img = "/images/gyms/cali_gym.jpg" },
                new { Name = "Calisthenics spot", Loc = "Haram, Giza", Bio = "Urban street workout hub.", Img = "/images/gyms/calisthenics_spot.jpg" },
                new { Name = "Calisthenics club maadi", Loc = "Giza Border, Egypt", Bio = "Cross-scope athletic club.", Img = "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&q=80&w=1000" },
                new { Name = "The jungle", Loc = "6th of October, Giza", Bio = "Outdoor/indoor jungle setup.", Img = "/images/gyms/the_jungle.jpg" },
                new { Name = "Go fit arena", Loc = "Giza, Egypt", Bio = "High-intensity training arena.", Img = "/images/gyms/go_fit.jpg" },
                new { Name = "Base 1", Loc = "Giza, Egypt", Bio = "Foundational strength base.", Img = "/images/gyms/base_1.jpg" },
                new { Name = "Flag academy", Loc = "Giza, Egypt", Bio = "Focusing on flags and static mastery.", Img = "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&q=80&w=1000" },
                new { Name = "Glory camp", Loc = "Giza, Egypt", Bio = "Victory through discipline.", Img = "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=1000" },
                new { Name = "Rise", Loc = "Giza, Egypt", Bio = "Level up your strength.", Img = "/images/gyms/rise.jpg" },
                new { Name = "Templex", Loc = "Giza, Egypt", Bio = "Ancient power, modern training.", Img = "/images/gyms/templex.jpg" }
            };

            var gymProfiles = new List<GymProfile>();
            var rng = new Random(42); // deterministic seed for consistent prices

            foreach (var g in gymsData)
            {
                string email = $"{g.Name.Replace(" ", "").ToLower()}@owner.com";
                var owner = await userManager.FindByEmailAsync(email);
                if (owner == null)
                {
                    owner = new ApplicationUser { UserName = email, Email = email, FullName = $"{g.Name} Owner", UserType = "Gym", EmailConfirmed = true };
                    await userManager.CreateAsync(owner, "Owner@123");
                    await userManager.AddToRoleAsync(owner, "Gym");
                }

                bool isGiza = g.Loc.Contains("Giza", StringComparison.OrdinalIgnoreCase) 
                              || g.Loc.Contains("October", StringComparison.OrdinalIgnoreCase);
                decimal sessionPrice = isGiza 
                    ? rng.Next(300, 601) // Giza: 300-600
                    : rng.Next(600, 1001); // Cairo: 600-1000

                var profile = await context.Gyms.FirstOrDefaultAsync(gp => gp.Name == g.Name);
                if (profile == null)
                {
                    profile = new GymProfile { Name = g.Name, Location = g.Loc, Bio = g.Bio, LogoUrl = g.Img, OwnerId = owner.Id, Approved = true, SessionPrice = sessionPrice };
                    context.Gyms.Add(profile);
                }
                else 
                {
                    profile.Location = g.Loc;
                    profile.Bio = g.Bio;
                    profile.LogoUrl = g.Img;
                    profile.Approved = true;
                    profile.SessionPrice = sessionPrice;
                }
                gymProfiles.Add(profile);
            }
            await context.SaveChangesAsync(); // Save all gyms once

            // 2. Seed Elite Trainers
            var trainersData = new[]
            {
                new { 
                    Name = "Mohamed Elaraby", 
                    Bio = "An Egyptian calisthenics athlete and coach with 10 years of experience. National Endurance 2nd place medalist associated with Phoenix Fit. Specialized in high-stamina training, strength, and online coaching.", 
                    Facts = "National Endurance 2nd place medalist, Phoenix Fit", 
                    GymIdx = 0, 
                    Img = "/images/trainers/mohamed_elaraby.jpg" 
                },
                new { 
                    Name = "Yasser Mohamed Abdullah", 
                    Bio = "An Egyptian athlete on the Street Workout national team. He participated in international championships like Riga. Specialized in strength, endurance, and freestyle skills.", 
                    Facts = "National Team Athlete, Riga Participant", 
                    GymIdx = 0, 
                    Img = "/images/trainers/yasser_mohamed.jpg" 
                },
                new { 
                    Name = "Ahmed Barakat", 
                    Bio = "Founder of XFIT. One of the first well-known calisthenics trainers in Egypt.", 
                    Facts = "Founder of XFIT", 
                    GymIdx = 8, 
                    Img = "/images/trainers/ahmed_barakat.jpg" 
                },
                new { 
                    Name = "Omda", 
                    Bio = "Head Coach, Madinati Branch. Experience in coaching beginners and advanced learners.", 
                    Facts = "Madinati Head Coach", 
                    GymIdx = 0, 
                    Img = "/images/trainers/omda.jpg" 
                },
                new { 
                    Name = "Zeid", 
                    Bio = "Head Coach at Katameya Branch. Specialized in Strength & Skills.", 
                    Facts = "Katameya Head Coach, Strength & Skills", 
                    GymIdx = 0, 
                    Img = "/images/trainers/zeid.jpg" 
                },
                new { 
                    Name = "Dalia Khalifa", 
                    Bio = "One of the most famous calisthenics trainers for girls in Egypt. Ladies Head Coach at XFIT.", 
                    Facts = "Ladies Head Coach at XFIT", 
                    GymIdx = 8, 
                    Img = "/images/trainers/dalia_khalifa.jpg" 
                },
                new { 
                    Name = "Osama Fawzy", 
                    Bio = "(Egyptian Superhuman) A famous street workout athlete in Cairo. Known for the Human Flag and performance moves in the street. He does training shows and freestyle workshops.", 
                    Facts = "Egyptian Superhuman, Human Flag Master", 
                    GymIdx = 0, 
                    Img = "/images/trainers/osama_fawzy.jpg" 
                },
                // Cairo Elite
                new { 
                    Name = "Karem Werbe", 
                    Bio = "With over 9 years of experience in the calisthenics world, I have dedicated my life to mastering bodyweight movements and helping others achieve their physical goals. As a top 3 national champion and battle winner, I bring a competitive edge and deep technical knowledge to every session.", 
                    Facts = "TOP 3 National Champion (22, 23), Ko-battles 2k18 winner.", 
                    GymIdx = 3, 
                    Img = "/images/trainers/karem_werbe.jpg" 
                },
                new { 
                    Name = "Heba Tawfik", 
                    Bio = "Certified personal coach and movement specialist. As a former 1st place champion in national calisthenics competitions, I understand what it takes to build a powerful and aesthetic body. Ambassador for Physique Clinics and specialist in female strength training.", 
                    Facts = "1st place in Calisthenics (2021-2022), Ambassador for Physique Clinics.", 
                    GymIdx = 0, 
                    Img = "/images/trainers/heba_tawfik.jpg" 
                },
                new { 
                    Name = "Omar Gabaly", 
                    Bio = "The pioneer of Calisthenics in Egypt. As a 3x National Champion and founder of the local movement, I focus on building the foundation of strength and discipline required for advanced mastery. Online coaching expert with global reach.", 
                    Facts = "3x National Champion. Founder of calisthenics in Egypt.", 
                    GymIdx = 3, 
                    Img = "/images/trainers/omar_el_gebaly.jpg" 
                },
                new { 
                    Name = "Ahmed Helmy", 
                    Bio = "I have been doing calisthenics since 2018, specializing in the freestyle category.\n\nFounder of RAGE Calisthenics located in Cairo Stadium, Nasr City, and Mivida, New Cairo.\n\n2023 World Champion & National Champion\n* 10x national competitions\n* 5x international competitions", 
                    Facts = "2023 World Champion, 10x National Competitions.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/ahmed_helmy.jpg" 
                },
                new { 
                    Name = "Akram Hammad", 
                    Bio = "3-time Egypt Champion with over a decade of elite training. Specialist in technical perfection and sustainable strength development. Founder of Inzan Athletics and mentor to hundreds of rising athletes.", 
                    Facts = "Practicing since 2013, 3x Egypt Champion.", 
                    GymIdx = 0, 
                    Img = "/images/trainers/akram_hammad.jpg" 
                },
                new { 
                    Name = "MohMed MaZZiKa", 
                    Bio = "Professional Coach and CrossFit Judge. Co-founder of BarFighters and a veteran of the street workout scene. I specialize in hybrid training that combines calisthenics endurance with explosive power.", 
                    Facts = "Co-Founder @barfighters, Professional Judge.", 
                    GymIdx = 2, 
                    Img = "/images/trainers/mohmed_mazzika.jpg" 
                },
                new { 
                    Name = "Ashraf Adel", 
                    Bio = "I have been doing calisthenics since 2017, specializing in the power & streetlift category.\n\n4th place at the World Championship 2022.\n\n3x National Champion  (three years in a row).\n\nWinner of the Asian qualifiers.\n\nWinner of 5 additional competitions in Egypt.\n\nFounder of RAGE Calisthenics located in Cairo Stadium, Nasr City, and Mivida, New Cairo.", 
                    Facts = "3x National Champion, 4th place World Championship 2022.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/ashraf_adel.jpg" 
                },
                new { 
                    Name = "Ibrahem Essa", 
                    Bio = "Optimum Nutrition Athlete and high-performance coach. I focus on tangible, physical results through structured calisthenics and nutrition. Specialist in physique transformation using bodyweight fundamentals.", 
                    Facts = "Optimum Nutrition Athlete, Online training specialist.", 
                    GymIdx = 8, 
                    Img = "/images/trainers/ibrahem_essa.jpg" 
                },
                new { 
                    Name = "Mahmoud Mrsal", 
                    Bio = "11 years of dedicated training experience. Coach at Gold's Gym and specialist in bodybuilding and calisthenics integration. I help athletes build aesthetic, functional physiques with military-grade discipline.", 
                    Facts = "Expert in physique development and discipline.", 
                    GymIdx = 0, 
                    Img = "/images/trainers/mahmoud_mrsal.jpg" 
                },
                new { 
                    Name = "Skinny (Marwan)", 
                    Bio = "Founder of The Process and The Process Games. I am dedicated to building the calisthenics community and infrastructure in Egypt. My coaching focuses on community growth and long-term athletic evolution.", 
                    Facts = "Community builder, Specialist in learning and development.", 
                    GymIdx = 1, 
                    Img = "/images/trainers/marwan_skinny.jpg" 
                },
                new { 
                    Name = "Eslam Isco", 
                    Bio = "Founder of Calisthenics Spot and 3rd place winner of Squad War Battle 2021. Specialist in base strength and fundamental mastery. I help beginners build the 'Isco' foundation needed for advanced skills.", 
                    Facts = "3rd Place Squad War Battle 2021, Master of fundamentals.", 
                    GymIdx = 3, 
                    Img = "/images/trainers/eslam_isco.jpg" 
                },
                new { 
                    Name = "Abdulrahman Mamdouh", 
                    Bio = "3x National Champion and 3rd in the 2022 World Championship in Latvia. I represent the pinnacle of Egyptian calisthenics on the global stage. Expert in advanced statics and competitive performance.", 
                    Facts = "Latvia 2022 World Podiums, World Cup Top 6.", 
                    GymIdx = 3, 
                    Img = "/images/trainers/abdulrahman_mamdouh.jpg" 
                },
                new { 
                    Name = "Rashad Ahmed", 
                    Bio = "The 720 King. First athlete in Egypt to perform advanced 360/720 rotations. Specialist in elite-level dynamics and freestyle creativity. I teach the art of gravity-defying movement.", 
                    Facts = "First to perform 720 in Egypt, Elite skills specialist.", 
                    GymIdx = 0, 
                    Img = "/images/trainers/rashad_ahmed.jpg" 
                },
                new { 
                    Name = "Mostafa Nasr", 
                    Bio = "Licensed Final Rep Judge and 3-time National Champion. My coaching is grounded in precision and competitive standards. I prepare athletes for the highest levels of professional competition.", 
                    Facts = "National Champion '23, '25, '26. Licensed Final Rep Judge.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/mostafa_nasr.jpg" 
                },

                // Giza Elite
                new { 
                    Name = "Amir Ashraf", 
                    Bio = "A multi-talented athlete and coach at Xfit Egypt. I combine the precision of an interior designer with the strength of calisthenics. My approach focuses on building a structured and powerful physique through disciplined movement.", 
                    Facts = "Interior Designer | 3D Visualizer, Coach at @xfit.egy.", 
                    GymIdx = 8, // Xfit
                    Img = "/images/trainers/amir_ashraf.jpg" 
                },
                new { 
                    Name = "Mohamed Hamed", 
                    Bio = "As a medical student and calisthenics athlete, I bridge the gap between science and sport. I focus on safe, effective training methods backed by my medical knowledge to ensure optimal health and performance.", 
                    Facts = "3rd Year Medical Student, Athlete/Coach.", 
                    GymIdx = 11, // Giza Main (shifted from 9)
                    Img = "/images/trainers/mohamed_hamed.jpg" 
                },
                new { 
                    Name = "Laila H Shimy", 
                    Bio = "A dedicated calisthenics coach focused on empowering individuals through bodyweight strength. I believe in perseverance and strive to help my clients reach their full potential, one rep at a time.", 
                    Facts = "Professional Calisthenics Trainer, Female community empowerer.", 
                    GymIdx = 12, // Cali gym (shifted from 10)
                    Img = "/images/trainers/laila_shimy.jpg" 
                },
                new { 
                    Name = "Abdulrahman Sayed", 
                    Bio = "A competitive street workout athlete and national medalist. I am passionate about liberating human potential through movement. Join me at Xfit Egypt to learn the skills and strength of a national-level athlete.", 
                    Facts = "National Championship 2025 (3rd Place).", 
                    GymIdx = 8, // Xfit
                    Img = "/images/trainers/abdulrahman_sayed.jpg" 
                },
                new { 
                    Name = "Amin Mostafa", 
                    Bio = "A double national silver medalist and certified fitness professional. As a co-founder of Bar Code, I provide expert guidance and scientific training programs to help you master calisthenics and reach peak fitness.", 
                    Facts = "NCSF Certified Personal Trainer, 2x National Silver Medalist.", 
                    GymIdx = 13, // Calisthenics spot (shifted from 11)
                    Img = "/images/trainers/amin_mostafa.jpg" 
                },
                new { 
                    Name = "Abdelrahman (sdq_sw_)", 
                    Bio = "A powerhouse in the Egyptian calisthenics scene. As a two-time national champion and world-class competitor, I specialize in raw strength and power. I am here to push your limits.", 
                    Facts = "2021 & 2024 National Champion, World Championship Participant.", 
                    GymIdx = 11, // Giza Main (shifted from 9)
                    Img = "/images/trainers/abdelrahman_sdq.jpg" 
                },
                new { 
                    Name = "Youssef Mostafa (calisonyx)", 
                    Bio = "Specializing in the art of calisthenics and body control. As a coach at Xfit Egypt, I focus on the technical aspects of movement to help you build a lean, functional, and aesthetically pleasing physique.", 
                    Facts = "Elite Calisthenics movement specialist.", 
                    GymIdx = 8, // Xfit
                    Img = "/images/trainers/youssef_mostafa.jpg" 
                },
                new { 
                    Name = "Maram Salaheldin", 
                    Bio = "I have been doing calisthenics since 2024, specializing in the freestyle category.\n\nCoach at RAGE calisthenics, cairo stadium branch.", 
                    Facts = "Calisthenics freestyle specialist.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/maram_salaheldin.jpg" 
                },
                new { 
                    Name = "Mostafa Nasr", 
                    Bio = "I have been doing calisthenics since 2020, specializing in the power & strength category.\n\n2026 national champion, power category middle weight.\n\n4x national competitions.\n\nCoach at RAGE calisthenics located in cairo stadium, nasr city and mivida, new cairo.", 
                    Facts = "2026 National Champion, Power Category Middle Weight. 4x national competitions.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/mostafa_nasr_new.jpg" 
                },
                new { 
                    Name = "Mostafa Maher", 
                    Bio = "I have been doing calisthenics since 2019, specializing in the power category.\n\n2026 national champion.\n\n3x national competitions.\n\nCoach at RAGE calisthenics, cairo stadium branch.", 
                    Facts = "2026 National Champion, 3x National Competitions.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/mostafa_maher.jpg" 
                },
                new { 
                    Name = "Mariam Adel", 
                    Bio = "I have been doing calisthenics since 2024, specializing in the strength category.\n\nCoach at RAGE calisthenics, mivida, new cairo branch.", 
                    Facts = "Strength category specialist.", 
                    GymIdx = 5, 
                    Img = "/images/trainers/mariam_adel.jpg" 
                },
            };

            foreach (var t in trainersData)
            {
                string email = $"{t.Name.Replace(" ", "").Replace("(", "").Replace(")", "").ToLower()}@trainer.com";
                if (t.Name == "Mostafa Nasr" && t.Img.Contains("new"))
                {
                    email = "mostafanasr_rage@trainer.com";
                }
                var trainerUser = await userManager.FindByEmailAsync(email);
                if (trainerUser == null)
                {
                    trainerUser = new ApplicationUser { UserName = email, Email = email, FullName = t.Name, UserType = "Trainer", EmailConfirmed = true, ProfilePictureUrl = t.Img };
                    await userManager.CreateAsync(trainerUser, "Trainer@123");
                    await userManager.AddToRoleAsync(trainerUser, "Trainer");
                }
                else 
                {
                    trainerUser.ProfilePictureUrl = t.Img;
                    await userManager.UpdateAsync(trainerUser);
                }

                var profile = await context.Trainers.FirstOrDefaultAsync(tp => tp.UserId == trainerUser.Id);
                if (profile == null)
                {
                    profile = new TrainerProfile
                    {
                        UserId = trainerUser.Id,
                        Bio = t.Bio,
                        Facts = t.Facts,
                        Location = gymProfiles[t.GymIdx].Location,
                        PricePerSession = 250,
                        PricePerMonth = 1500,
                        IsApproved = true,
                        IsFreelance = false,
                        ImageUrl = t.Img,
                        GymId = gymProfiles[t.GymIdx].GymProfileID
                    };
                    context.Trainers.Add(profile);
                }
                else 
                {
                    profile.Bio = t.Bio;
                    profile.Facts = t.Facts;
                    profile.ImageUrl = t.Img;
                    profile.GymId = gymProfiles[t.GymIdx].GymProfileID;
                    profile.Location = gymProfiles[t.GymIdx].Location;
                }
            }
            await context.SaveChangesAsync(); // Save all trainers once

            // 3. Seed Products
            var productsData = new[]
            {
                new { Name = "Push up stand wooden", Desc = "Premium handcrafted wooden parallettes for deep push-ups and core stability. Features non-slip grips and a sleek, minimalist urban design.", Price = 800m, Cat = "Equipment", Stock = 5, Img = "/images/products/wooden_pushup_stands.png" },
                new { Name = "Ergonomic Push-Up Bars", Desc = "High-density foam padded push-up stands designed to reduce wrist strain and maximize chest activation. Lightweight and portable for street workouts.", Price = 600m, Cat = "Equipment", Stock = 4, Img = "/images/products/ergonomic_pushup_bars.png" },
                new { Name = "Wall-Mounted Pull-Up Bar", Desc = "Industrial-grade heavy duty wall-mounted power station. Includes integrated rings and multiple grip options for a complete upper body workout.", Price = 8000m, Cat = "Equipment", Stock = 8, Img = "/images/products/power_tower_rings.png" },
                new { Name = "Multi-Grip Pro Pull-Up Bar", Desc = "Professional wall-mounted bar with 8 different grip positions. Perfect for targeting every muscle group. Built for extreme durability.", Price = 3500m, Cat = "Equipment", Stock = 0, Img = "/images/products/multi_grip_pullup_bar.png" },

            };

            foreach (var p in productsData)
            {
                var product = await context.Products.FirstOrDefaultAsync(pr => pr.Name == p.Name);
                if (product == null)
                {
                    product = new StoreProduct { Name = p.Name, Description = p.Desc, BasePrice = p.Price, Category = p.Cat, Stock = p.Stock, ImageUrl = p.Img };
                    context.Products.Add(product);
                }
                else 
                {
                    product.Description = p.Desc;
                    product.BasePrice = p.Price;
                    product.Category = p.Cat;
                    product.Stock = p.Stock;
                    product.ImageUrl = p.Img;
                }
            }
            await context.SaveChangesAsync();

            // 4. Seed Skills for all trainers
            var allTrainers = await context.Trainers.Include(t => t.Skills).Include(t => t.User).ToListAsync();
            var random = new Random();
            foreach(var tr in allTrainers)
            {
                // Remove existing skills if they exist
                if(tr.Skills != null && tr.Skills.Any())
                {
                    context.Skills.RemoveRange(tr.Skills);
                }
                
                int minPrice = 1000;
                int maxPrice = 1500;
                string name = tr.User?.FullName ?? "";
                if (name == "Ahmed Barakat") { minPrice = 600; maxPrice = 1200; }
                else if (name == "Omda") { minPrice = 400; maxPrice = 700; }
                else if (name == "Zeid") { minPrice = 400; maxPrice = 700; }
                else if (name == "Dalia Khalifa") { minPrice = 300; maxPrice = 600; }
                else if (name == "Osama Fawzy") { minPrice = 300; maxPrice = 700; }
                else if (name == "Mohamed Elaraby") { minPrice = 400; maxPrice = 600; }
                else if (name == "Yasser Mohamed Abdullah") { minPrice = 600; maxPrice = 1200; }
                
                // Add Private Session
                context.Skills.Add(new Skill 
                {
                    TrainerProfileId = tr.TrainerProfileID,
                    Name = "Private Session",
                    Price = random.Next(minPrice, maxPrice),
                    Duration = 60
                });
            }
            await context.SaveChangesAsync();

            // 5. Seed Analytics Data
            await SeedAnalyticsDataAsync(context);
        }

        private static async Task SeedAnalyticsDataAsync(ApplicationDbContext context)
        {
            var random = new Random();
            var currentYear = DateTime.Now.Year;

            // Only seed if empty or very low count
            if (await context.Bookings.CountAsync() > 20)
            {
                return;
            }

            var allUsers = await context.Users.ToListAsync();
            var allTrainers = await context.Trainers.ToListAsync();
            var allGyms = await context.Gyms.ToListAsync();
            var allProducts = await context.Products.ToListAsync();

            if (!allUsers.Any() || !allTrainers.Any() || !allGyms.Any() || !allProducts.Any())
                return;

            // Generate ~50 Bookings
            for (int i = 0; i < 50; i++)
            {
                var user = allUsers[random.Next(allUsers.Count)];
                var trainer = allTrainers[random.Next(allTrainers.Count)];
                var month = random.Next(1, 13);
                var day = random.Next(1, 28);
                var sessionDate = new DateTime(currentYear, month, day, random.Next(8, 20), 0, 0);

                context.Bookings.Add(new Booking
                {
                    UserId = user.Id,
                    TrainerId = trainer.TrainerProfileID,
                    Location = trainer.Location ?? "Cairo, Egypt",
                    SessionDateTime = sessionDate,
                    Status = "Confirmed",
                    Price = random.Next(1000, 1500)
                });
            }

            // Generate ~30 Orders
            for (int i = 0; i < 30; i++)
            {
                var user = allUsers[random.Next(allUsers.Count)];
                var month = random.Next(1, 13);
                var day = random.Next(1, 28);
                var orderDate = new DateTime(currentYear, month, day);

                var order = new Order
                {
                    UserId = user.Id,
                    OrderDate = orderDate,
                    Status = "Delivered",
                    ShippingAddress = "123 Mock Analytics St, Cairo",
                    OrderItems = new List<OrderItem>()
                };

                // Add 1-3 items
                int itemCount = random.Next(1, 4);
                for (int j = 0; j < itemCount; j++)
                {
                    var product = allProducts[random.Next(allProducts.Count)];
                    order.OrderItems.Add(new OrderItem
                    {
                        ProductId = product.StoreProductID,
                        Quantity = random.Next(1, 3),
                        UnitPrice = product.BasePrice
                    });
                }

                context.Orders.Add(order);
            }

            // Generate ~20 Subscriptions
            for (int i = 0; i < 20; i++)
            {
                var user = allUsers[random.Next(allUsers.Count)];
                var month = random.Next(1, 13);
                var day = random.Next(1, 28);
                var endDate = new DateTime(currentYear, month, day).AddMonths(1);
                
                context.Subscriptions.Add(new Subscription
                {
                    UserId = user.Id,
                    EndDate = endDate,
                    IsActive = true,
                    PlanType = "Monthly"
                });
            }

            await context.SaveChangesAsync();
        }
    }
}
