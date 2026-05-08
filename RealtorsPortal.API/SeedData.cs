using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API
{
    public static class SeedData
    {
        public static async Task Initialize(IServiceProvider serviceProvider)
        {
            var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var context = serviceProvider.GetRequiredService<ApplicationDbContext>();

            // Ensure database is created
            await context.Database.EnsureCreatedAsync();

            // Seed Admin
            if (!userManager.Users.Any(u => u.Email == "admin@realtors.com"))
            {
                var admin = new ApplicationUser
                {
                    UserName = "admin@realtors.com",
                    Email = "admin@realtors.com",
                    FullName = "Admin User",
                    PhoneNumber = "1234567890",
                    Role = UserRole.Admin,
                    EmailConfirmed = true
                };
                await userManager.CreateAsync(admin, "Admin@123");
            }

            // Seed Agent
            if (!userManager.Users.Any(u => u.Email == "agent@realtors.com"))
            {
                var agent = new ApplicationUser
                {
                    UserName = "agent@realtors.com",
                    Email = "agent@realtors.com",
                    FullName = "John Agent",
                    PhoneNumber = "9876543210",
                    Role = UserRole.Agent,
                    EmailConfirmed = true
                };
                var result = await userManager.CreateAsync(agent, "Agent@123");
                
                if (result.Succeeded)
                {
                    // Create Agent Profile
                    var agentProfile = new AgentProfile
                    {
                        UserId = agent.Id,
                        CompanyName = "Premium Realty",
                        LicenseNo = "LIC-12345",
                        Address = "123 Business Street, New York"
                    };
                    context.AgentProfiles.Add(agentProfile);
                    await context.SaveChangesAsync();
                }
            }

            // Seed Seller
            if (!userManager.Users.Any(u => u.Email == "seller@realtors.com"))
            {
                var seller = new ApplicationUser
                {
                    UserName = "seller@realtors.com",
                    Email = "seller@realtors.com",
                    FullName = "Jane Seller",
                    PhoneNumber = "5551234567",
                    Role = UserRole.Seller,
                    EmailConfirmed = true
                };
                var result = await userManager.CreateAsync(seller, "Seller@123");
                
                if (result.Succeeded)
                {
                    // Create Seller Profile
                    var sellerProfile = new SellerProfile
                    {
                        UserId = seller.Id,
                        Address = "456 Home Avenue, Los Angeles"
                    };
                    context.SellerProfiles.Add(sellerProfile);
                    await context.SaveChangesAsync();
                }
            }

            // Seed Categories
            if (!context.Categories.Any())
            {
                context.Categories.AddRange(
                    new Category { Name = "Residential", Description = "Houses, apartments, condos", IsActive = true },
                    new Category { Name = "Commercial", Description = "Offices, retail, warehouses", IsActive = true },
                    new Category { Name = "Land", Description = "Plots, agricultural land", IsActive = true }
                );
                await context.SaveChangesAsync();
            }

            // Seed Locations
            if (!context.Countries.Any())
            {
                var country = new Country { Name = "USA", Status = true };
                context.Countries.Add(country);
                await context.SaveChangesAsync();

                var region = new Region { Name = "New York", Status = true, CountryId = country.Id };
                context.Regions.Add(region);
                await context.SaveChangesAsync();

                var city = new City { Name = "NYC", Status = true, RegionId = region.Id };
                context.Cities.Add(city);
                await context.SaveChangesAsync();
                
                var area = new Area { Name = "Manhattan", Status = true, CityId = city.Id };
                context.Areas.Add(area);
                await context.SaveChangesAsync();

                // Seed Pakistan
                var countryPk = new Country { Name = "Pakistan", Status = true };
                context.Countries.Add(countryPk);
                await context.SaveChangesAsync();

                var regionSindh = new Region { Name = "Sindh", Status = true, CountryId = countryPk.Id };
                context.Regions.Add(regionSindh);
                await context.SaveChangesAsync();

                var cityKarachi = new City { Name = "Karachi", Status = true, RegionId = regionSindh.Id };
                context.Cities.Add(cityKarachi);
                await context.SaveChangesAsync();

                var areaJauhar = new Area { Name = "Gulistan-e-Jauhar", Status = true, CityId = cityKarachi.Id };
                context.Areas.Add(areaJauhar);
                await context.SaveChangesAsync();
            }
            else
            {
                // Fix existing data mapping if necessary
                var sindh = await context.Regions.FirstOrDefaultAsync(r => r.Name == "Sindh");
                var karachi = await context.Cities.FirstOrDefaultAsync(c => c.Name == "Karachi");
                
                if (sindh != null && karachi != null && karachi.RegionId != sindh.Id)
                {
                    karachi.RegionId = sindh.Id;
                    await context.SaveChangesAsync();
                }
            }

            // Seed Subscription Packages
            if (!context.SubscriptionPackages.Any())
            {
                context.SubscriptionPackages.AddRange(
                    new SubscriptionPackage { Name = "Basic", Price = 0, DurationDays = 30, MaxAds = 5, MaxImages = 5, Status = true },
                    new SubscriptionPackage { Name = "Premium", Price = 99, DurationDays = 30, MaxAds = 20, MaxImages = 15, Status = true }
                );
                await context.SaveChangesAsync();
            }
        }
    }
}
