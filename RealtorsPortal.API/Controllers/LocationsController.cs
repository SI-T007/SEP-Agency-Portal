using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RealtorsPortal.API.Data;
using RealtorsPortal.API.Models;

namespace RealtorsPortal.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LocationsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LocationsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("countries")]
        public async Task<ActionResult<IEnumerable<Country>>> GetCountries()
        {
            return await _context.Countries.Where(c => c.Status).ToListAsync();
        }

        [HttpGet("regions/{countryId}")]
        public async Task<ActionResult<IEnumerable<Region>>> GetRegions(int countryId)
        {
            return await _context.Regions.Where(r => r.CountryId == countryId && r.Status).ToListAsync();
        }

        [HttpGet("cities/{regionId}")]
        public async Task<ActionResult<IEnumerable<City>>> GetCities(int regionId)
        {
            return await _context.Cities.Where(c => c.RegionId == regionId && c.Status).ToListAsync();
        }

        [HttpGet("areas/{cityId}")]
        public async Task<ActionResult<IEnumerable<Area>>> GetAreas(int cityId)
        {
            return await _context.Areas.Where(a => a.CityId == cityId && a.Status).ToListAsync();
        }

        [HttpGet("all-regions")]
        public async Task<ActionResult<IEnumerable<object>>> GetAllRegions()
        {
            return await _context.Regions
                .Include(r => r.Country)
                .Select(r => new { r.Id, r.Name, r.Status, r.CountryId, ParentName = r.Country.Name })
                .ToListAsync();
        }

        [HttpGet("all-cities")]
        public async Task<ActionResult<IEnumerable<object>>> GetAllCities()
        {
            return await _context.Cities
                .Include(c => c.Region)
                .Select(c => new { c.Id, c.Name, c.Status, c.RegionId, ParentName = c.Region.Name })
                .ToListAsync();
        }

        [HttpGet("all-areas")]
        public async Task<ActionResult<IEnumerable<object>>> GetAllAreas()
        {
            return await _context.Areas
                .Include(a => a.City)
                .Select(a => new { a.Id, a.Name, a.Status, a.CityId, ParentName = a.City.Name })
                .ToListAsync();
        }

        // Countries Management
        [HttpPost("countries")]
        public async Task<ActionResult<Country>> CreateCountry(Country country)
        {
            _context.Countries.Add(country);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetCountries), new { id = country.Id }, country);
        }

        [HttpPut("countries/{id}")]
        public async Task<IActionResult> UpdateCountry(int id, Country country)
        {
            if (id != country.Id) return BadRequest();
            _context.Entry(country).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("countries/{id}")]
        public async Task<IActionResult> DeleteCountry(int id)
        {
            var country = await _context.Countries.FindAsync(id);
            if (country == null) return NotFound();
            _context.Countries.Remove(country);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        // Regions Management
        [HttpPost("regions")]
        public async Task<ActionResult<Region>> CreateRegion(Region region)
        {
            _context.Regions.Add(region);
            await _context.SaveChangesAsync();
            return Ok(region);
        }

        [HttpPut("regions/{id}")]
        public async Task<IActionResult> UpdateRegion(int id, Region region)
        {
            if (id != region.Id) return BadRequest();
            _context.Entry(region).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("regions/{id}")]
        public async Task<IActionResult> DeleteRegion(int id)
        {
            var region = await _context.Regions.FindAsync(id);
            if (region == null) return NotFound();
            _context.Regions.Remove(region);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        // Cities Management
        [HttpPost("cities")]
        public async Task<ActionResult<City>> CreateCity(City city)
        {
            _context.Cities.Add(city);
            await _context.SaveChangesAsync();
            return Ok(city);
        }

        [HttpPut("cities/{id}")]
        public async Task<IActionResult> UpdateCity(int id, City city)
        {
            if (id != city.Id) return BadRequest();
            _context.Entry(city).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("cities/{id}")]
        public async Task<IActionResult> DeleteCity(int id)
        {
            var city = await _context.Cities.FindAsync(id);
            if (city == null) return NotFound();
            _context.Cities.Remove(city);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        // Areas Management
        [HttpPost("areas")]
        public async Task<ActionResult<Area>> CreateArea(Area area)
        {
            _context.Areas.Add(area);
            await _context.SaveChangesAsync();
            return Ok(area);
        }

        [HttpPut("areas/{id}")]
        public async Task<IActionResult> UpdateArea(int id, Area area)
        {
            if (id != area.Id) return BadRequest();
            _context.Entry(area).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("areas/{id}")]
        public async Task<IActionResult> DeleteArea(int id)
        {
            var area = await _context.Areas.FindAsync(id);
            if (area == null) return NotFound();
            _context.Areas.Remove(area);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
